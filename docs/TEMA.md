# Denge — Prompt R tasarımı: "Gece" (koyu) + "Gün" (açık) (3 Aralık 2026)

Kaynak: `docs/tasarim/yeni/YENIDEN_TASARIM.md`, taslaklar `a.html` (Gece) ve `b.html` (Gün). Bu bölüm geçerlidir; aşağıdaki "Mezura" ve "Lacivert + mercan" bölümleri tarihçe olarak kalır. Mezura şeridi, "gölge yok" ve "degrade yok" kuralları kalktı; birim, yazım (ara nokta, büyük harf, emoji yok), AA kontrast ve "kırmızı yalnız güvenlik" kuralları sürüyor.

| Rol | Gece | Gün |
|---|---|---|
| zemin | #0E1322 | #EFF3F1 |
| kart | cam: rgb(255 255 255 / .045) + 1 px rgb(255 255 255 / .07) çerçeve + üstte iç parlaklık, bulanık arka plan | #FFFFFF, gölge 0 6px 18px rgb(20 40 30 / .06) |
| alt sayfa / kart pencere | #161C2D dolu (`--yuzey-dolu`) | #FFFFFF + gölge |
| metin / soluk | #F2F4F8 / #9AA3B8 | #14201B / #5E6B66 |
| kalori | degrade #FF9A6B → #FF5E62 (`--kalori-dolgu`) | #FF6B4A; kutu zemini #CC4125 (beyaz yazı AA) |
| adım | #5BE49B | #22B573; kutu #14804F |
| su | degrade #7CC4FF → #3D8BFD | #3D8BFD; kutu #2A6DD8 |
| protein | degrade #B48CFF → #8B5CF6 | #8B5CF6; kutu #7C4CE8 |
| kilo ve ilerleme | #FFC857 (`--mezura`, eski ad) | #F2A900; çizgi #B87F00 |
| birincil düğme | beyaz zemin, #0E1322 yazı | #14201B zemin, beyaz yazı |
| büyük rakam / başlık | 300 / 620 | 800 / 800 |
| köşe | liste ve giriş 16, düğme 20, kutu ve kart 24, büyük kart ve alt sayfa 30, çip tam | aynı |

Yazı: gövde ve rakamlar Onest (değişken, `tabular-nums`). Karşılama yazısı yalnız `.karsilama` sınıfında Unbounded 600 (30 px, -0.01em, satır 1,05). Archivo kalktı (172 KB → Onest + Unbounded ~70 KB).
Işıltı (`.isilti`, yalnız Gece): ana göstergenin arkasında `blur(70px)` daire, ekranda en fazla iki.
İlerleme çubuğu: `mezura()` adı korunur (çağıran ekranlar değişmesin), çıktısı yuvarlak çubuk; `konu` kalori | protein | su | adim | kilo | karb | yag.

### Kontrast (`node tools/kimlik-kontrast.mjs`; `tests/kimlik.test.mjs` denetler)

| Tema | Ön plan | Arka plan | Oran | Gerekli | Kullanım |
|---|---|---|---|---|---|
| Gece | --metin #F2F4F8 | --zemin #0E1322 | 16,80 ✓ | 4,5 | ana metin |
| Gece | --metin #F2F4F8 | --yuzey-dolu #161C2D | 15,40 ✓ | 4,5 | kart ve alt sayfa metni |
| Gece | --soluk #9AA3B8 | --zemin #0E1322 | 7,32 ✓ | 4,5 | ikincil metin |
| Gece | --soluk #9AA3B8 | --yuzey-dolu #161C2D | 6,71 ✓ | 4,5 | kartta ikincil metin |
| Gece | --birincil-yazi #0E1322 | --birincil-zemin #FFFFFF | 18,50 ✓ | 4,5 | birincil düğme |
| Gece | --sekme-soluk #8E98AE | --menu-zemin #141A2C | 5,97 ✓ | 4,5 | seçili olmayan sekme |
| Gece | --vurgu-yazi #FF8D6A | --zemin #0E1322 | 8,17 ✓ | 4,5 | kalori rengi yazı |
| Gece | --nane #5BE49B | --zemin #0E1322 | 11,47 ✓ | 3 | adım halkası (grafik) |
| Gece | --su #7CC4FF | --zemin #0E1322 | 9,87 ✓ | 3 | su göstergesi (grafik) |
| Gece | --protein #B48CFF | --zemin #0E1322 | 7,17 ✓ | 3 | protein çubuğu (grafik) |
| Gece | --mezura-kenar #FFC857 | --zemin #0E1322 | 12,03 ✓ | 3 | kilo ve ilerleme çizgisi (grafik) |
| Gece | --hedef #FF7A5C | --zemin #0E1322 | 7,22 ✓ | 3 | hedef işareti (grafik) |
| Gece | --su-metin #A9D2F8 | --zemin #0E1322 | 11,68 ✓ | 4,5 | su yazısı |
| Gece | --risk-metin #F87171 | --zemin #0E1322 | 6,69 ✓ | 4,5 | güvenlik uyarısı |
| Gün | --metin #14201B | --zemin #EFF3F1 | 14,98 ✓ | 4,5 | ana metin |
| Gün | --metin #14201B | --yuzey-dolu #FFFFFF | 16,77 ✓ | 4,5 | kart ve alt sayfa metni |
| Gün | --soluk #5E6B66 | --zemin #EFF3F1 | 4,98 ✓ | 4,5 | ikincil metin |
| Gün | --soluk #5E6B66 | --yuzey-dolu #FFFFFF | 5,57 ✓ | 4,5 | kartta ikincil metin |
| Gün | --birincil-yazi #FFFFFF | --birincil-zemin #14201B | 16,77 ✓ | 4,5 | birincil düğme |
| Gün | --sekme-soluk #66736E | --menu-zemin #FFFFFF | 4,95 ✓ | 4,5 | seçili olmayan sekme |
| Gün | --vurgu-yazi #B8391C | --zemin #EFF3F1 | 5,15 ✓ | 4,5 | kalori rengi yazı |
| Gün | --kutu-yazi #FFFFFF | --kutu-kalori #CC4125 | 4,83 ✓ | 4,5 | kalori kutusu (Gün) |
| Gün | --kutu-yazi #FFFFFF | --kutu-adim #14804F | 4,96 ✓ | 4,5 | adım kutusu (Gün) |
| Gün | --kutu-yazi #FFFFFF | --kutu-su #2A6DD8 | 4,91 ✓ | 4,5 | su kutusu (Gün) |
| Gün | --kutu-yazi #FFFFFF | --kutu-protein #7C4CE8 | 5,18 ✓ | 4,5 | protein kutusu (Gün) |
| Gün | --nane #1A9E62 | --zemin #EFF3F1 | 3,07 ✓ | 3 | adım halkası (grafik) |
| Gün | --su #2F74E0 | --zemin #EFF3F1 | 4,00 ✓ | 3 | su göstergesi (grafik) |
| Gün | --mezura-kenar #B87F00 | --zemin #EFF3F1 | 3,09 ✓ | 3 | kilo ve ilerleme çizgisi (grafik) |
| Gün | --hedef #CC4125 | --zemin #EFF3F1 | 4,31 ✓ | 3 | hedef işareti (grafik) |
| Gün | --su-metin #1E5A99 | --zemin #EFF3F1 | 6,30 ✓ | 4,5 | su yazısı |
| Gün | --risk-metin #B42323 | --zemin #EFF3F1 | 5,85 ✓ | 4,5 | güvenlik uyarısı |

# Denge — kimlik "Mezura" (1 Aralık 2026, Prompt G)

Kaynak: `docs/kimlik/KIMLIK.md`. Bu bölüm geçerlidir; aşağıdaki "Lacivert + mercan" bölümü tarihçe olarak kalır.

## Eski ad → yeni değer

| Değişken | Lacivert + mercan (eski) | Mezura koyu | Mezura açık | Görev |
|---|---|---|---|---|
| --zemin, --taban | #101833, #0A0F1F (degrade) | #152238 | #F4F6F9 | sayfa (düz, degrade yok) |
| --yuzey | #1A2547 | #1D2D47 | #FFFFFF | gruplanmış satırlar, kart |
| --yuzey-2 | #22305A | #24375A | #EEF1F6 | iç içe yüzey |
| --cizgi, **--ince** (yeni) | #34406A | #34476A | #D5DBE5 | ayırıcı, çerçeve, boş çentik |
| --metin, --metin-guclu | #C9CFE3, #EEF1FA | #ECEFF4 | #152238 | ana metin (tek ton) |
| --soluk, --metin-2 | #8A95BC, saydam | #9AA6BF | #5B6782 | ikincil metin |
| **--mezura** (yeni) | — | #F2C230 | #E5B21B | ilerleme şeridi, seçili sekme işareti |
| **--mezura-cizgi** (yeni) | — | #152238 | #152238 | şerit üstündeki çentik ve rakamlar |
| **--mezura-kenar** (yeni) | — | #F2C230 | #9A7400 | dolu şeridin kenarı (açık temada 3:1 için) |
| **--mercan**, --vurgu | #FF7A59 | #FF6B4A | #FF6B4A | birincil düğme zemini |
| **--hedef** (yeni) | — | #FF6B4A | #E0482A | mezuradaki hedef çizgisi |
| **--vurgu-yazi** (yeni) | (--vurgu) | #FF8466 | #B23A1C | mercan renkli yazı (okunur ton) |
| --vurgu-metni | #101833 / #FFFFFF | #152238 | #152238 | mercan üstündeki yazı |
| **--nane**, --iyi | #34D399 | #57D3A6 | #1E9E74 | tamamlandı |
| --su | #4FA3F0 | #5BA8F0 | #3B8EDB | yalnızca su |
| --golge-1/2/3, --isik | gölge ve ışık degradesi | kaldırıldı | kaldırıldı | derinlik yüzey tonuyla |
| --r-1/2/3, **--r-4** | 10/14/22 | 12/14/18/24 | aynı | giriş, düğme, grup, alt sayfa |

Kurallar: seçili çip ve seçenek mercan değil `--metin` dolgulu; bağlantı ve metin düğmeleri `--metin` renkli ve alt çizgili; `color: var(--vurgu)` olan her yer `--vurgu-yazi`'ya geçti.
Keskin geçişli bölmeler degrade sayılmaz ve testte izinlidir: `.skala` (BKİ renk skalası), `.sm-kutu.yarim`, `.vizor-cizgi` (kamera kılavuzu), `.plan-onizleme` (solma maskesi).

## Birim kuralı (1 Aralık, kullanıcı geri bildirimi)

- Ekranda görünen her ölçü sayısı biriminiyle yazılır: kcal, g, kg, cm, mg, ml, bardak, adım, dk, saat, %, porsiyon, dilim, küp …
- Birim sayıyla **aynı satırda**, sayıdan küçük (yüksekliği ~%40–55) ve soluk: `<b>1.112<span class="birim">kcal</span></b>`. Çizimlerde `<tspan class="hk-birim">`. Paylaşılan görsellerde de aynı.
- Birimsiz olanlar yalnızca gerçekten birimsiz sayılar: oranlar (bel/boy 0,63) ve beden harfi (2XL); bunlar `data-birimsiz` ile açıkça işaretlenir. Adım sıra numarası ("2. adım") ölçü değildir.
- Mezura etiketlerine birim gerekmez; hedef yazısı birimli ("hedef 1.950 kcal"). 0–hedef arası hiçbir etiket kaybolmaz: dolu kenarı etiketin üstünden geçerse etiket iki renkli çizilir (lacivert kopya dolu alana `clipPath` ile kırpılır); hedef çizgisine çarpan etiket çentiğin soluna alınır.
- Ara noktayla birleştirilmiş meta yazı ("A · B · C") yok; virgül ya da ayrı satır.
- Denetim: `tools/birim-tarama.mjs` (duman testinde 5 ana ekran), `tests/hikaye.test.mjs` (çizimler), `tests/kimlik.test.mjs` (mezura), `tests/dil.test.mjs` (ara nokta).

## Kontrast (WCAG 2.1, `node tools/kimlik-kontrast.mjs`; `tests/kimlik.test.mjs` aynı tabloyu denetler)

| Tema | Ön plan | Arka plan | Oran | Gerekli | Kullanım |
|---|---|---|---|---|---|
| Koyu | --metin #ECEFF4 | --zemin #152238 | 13,83 ✓ | 4,5 | ana metin |
| Koyu | --metin #ECEFF4 | --yuzey #1D2D47 | 12,00 ✓ | 4,5 | gruplanmış satır metni |
| Koyu | --soluk #9AA6BF | --zemin #152238 | 6,51 ✓ | 4,5 | ikincil metin |
| Koyu | --soluk #9AA6BF | --yuzey #1D2D47 | 5,65 ✓ | 4,5 | satır açıklaması |
| Koyu | --vurgu-metni #152238 | --mercan #FF6B4A | 5,66 ✓ | 4,5 | birincil düğme yazısı |
| Koyu | --zemin #152238 | --metin #ECEFF4 | 13,83 ✓ | 4,5 | seçili çip yazısı |
| Koyu | --vurgu-yazi #FF8466 | --zemin #152238 | 6,64 ✓ | 4,5 | mercan yazı (uyarı/vurgu) |
| Koyu | --vurgu-yazi #FF8466 | --yuzey #1D2D47 | 5,76 ✓ | 4,5 | mercan yazı yüzeyde |
| Koyu | --mezura-cizgi #152238 | --mezura #F2C230 | 9,51 ✓ | 4,5 | mezura üstündeki rakamlar |
| Koyu | --mezura-kenar #F2C230 | --zemin #152238 | 9,51 ✓ | 3 | mezura şeridinin kenarı (grafik öğe) |
| Koyu | --hedef #FF6B4A | --zemin #152238 | 5,66 ✓ | 3 | hedef çizgisi (grafik öğe) |
| Koyu | --nane #57D3A6 | --zemin #152238 | 8,55 ✓ | 3 | tamamlandı işareti (grafik öğe) |
| Koyu | --su #5BA8F0 | --zemin #152238 | 6,30 ✓ | 3 | su bardakları (grafik öğe) |
| Koyu | --ince #34476A | --zemin #152238 | 1,71 ✓ | 1,2 | ayırıcı (süs değil, bilgi taşımaz) |
| Koyu | --su-metin #A9D2F8 | --zemin #152238 | 10,06 ✓ | 4,5 | su yazısı |
| Koyu | --risk-metin #F87171 | --zemin #152238 | 5,76 ✓ | 4,5 | güvenlik uyarısı |
| Açık | --metin #152238 | --zemin #F4F6F9 | 14,72 ✓ | 4,5 | ana metin |
| Açık | --metin #152238 | --yuzey #FFFFFF | 15,94 ✓ | 4,5 | gruplanmış satır metni |
| Açık | --soluk #5B6782 | --zemin #F4F6F9 | 5,23 ✓ | 4,5 | ikincil metin |
| Açık | --soluk #5B6782 | --yuzey #FFFFFF | 5,66 ✓ | 4,5 | satır açıklaması |
| Açık | --vurgu-metni #152238 | --mercan #FF6B4A | 5,66 ✓ | 4,5 | birincil düğme yazısı |
| Açık | --zemin #F4F6F9 | --metin #152238 | 14,72 ✓ | 4,5 | seçili çip yazısı |
| Açık | --vurgu-yazi #B23A1C | --zemin #F4F6F9 | 5,52 ✓ | 4,5 | mercan yazı (uyarı/vurgu) |
| Açık | --vurgu-yazi #B23A1C | --yuzey #FFFFFF | 5,97 ✓ | 4,5 | mercan yazı yüzeyde |
| Açık | --mezura-cizgi #152238 | --mezura #E5B21B | 8,13 ✓ | 4,5 | mezura üstündeki rakamlar |
| Açık | --mezura-kenar #9A7400 | --zemin #F4F6F9 | 3,98 ✓ | 3 | mezura şeridinin kenarı (grafik öğe) |
| Açık | --hedef #E0482A | --zemin #F4F6F9 | 3,78 ✓ | 3 | hedef çizgisi (grafik öğe) |
| Açık | --nane #1E9E74 | --zemin #F4F6F9 | 3,13 ✓ | 3 | tamamlandı işareti (grafik öğe) |
| Açık | --su #3B8EDB | --zemin #F4F6F9 | 3,19 ✓ | 3 | su bardakları (grafik öğe) |
| Açık | --ince #D5DBE5 | --zemin #F4F6F9 | 1,29 ✓ | 1,2 | ayırıcı (süs değil, bilgi taşımaz) |
| Açık | --su-metin #1E5A99 | --zemin #F4F6F9 | 6,51 ✓ | 4,5 | su yazısı |
| Açık | --risk-metin #B42323 | --zemin #F4F6F9 | 6,05 ✓ | 4,5 | güvenlik uyarısı |

# Denge — Lacivert + mercan tema (seçildi: 30 Kasım 2026)

İkon: `docs/ikon-onerileri/SECILEN-mezura-mercan.svg` (Mezura, renk 3). Önizleme: `docs/ikon-onerileri/tema-onizleme.html`.
Koordinatör bu eşlemeyi uygulamanın bir kopyasında denedi; tüm ekranlar düzgün, kontrast kontrol edildi.

## CSS değişkenleri (`:root`)

| Değişken | Eski | Yeni |
|---|---|---|
| --taban | #0D120E | #0A0F1F |
| --zemin | #0F1F17 | #101833 |
| --yuzey | #1E3A2E | #1A2547 |
| --yuzey-2 | #24443A | #22305A |
| --cizgi | #3D4337 | #34406A |
| --orta | #3E5A3F | #2E3B63 |
| --soluk | #6B7F67 | #8A95BC |
| --metin | #C7CBB8 | #C9CFE3 |
| --metin-guclu | #E6E9DA | #EEF1FA |
| --metin-2 | rgb(199 203 184 / .72) | rgb(201 207 227 / .72) |
| --vurgu, --isik-sol, --protein | #C8D05A | #FF7A59 |
| --isik-sag | #CED761 | #FF9877 |
| --vurgu-metni | #0F1F17 | #101833 |
| --karb | #7EC8C9 | #A78BFA |
| --yag, --uyari | #FCA243 | #FBBF24 |
| --su | #4FA3F0 | #4FA3F0 (aynı) |
| --iyi | #C8D05A | #34D399 |
| --risk | #E8584A | #EF4444 |

Kontrast (WCAG): metin/zemin 11,3 · metin/yüzey 9,7 · soluk/yüzey 5,1 · vurgu-metni/vurgu 6,8 · vurgu/yüzey 5,8 — hepsi ≥ 4,5.

## Sabit yazılmış renkler (CSS + JS)

`rgb(R G B / a)` biçimindeki üçlüleri değiştir (alfa aynı kalır):

| Eski üçlü | Yeni üçlü | Neydi |
|---|---|---|
| 200 208 90 | 255 122 89 | vurgu |
| 206 215 97 | 255 152 119 | ışık |
| 62 90 63 | 46 59 99 | orta |
| 61 67 55 | 52 64 106 | çizgi |
| 15 31 23 | 16 24 51 | zemin |
| 30 58 46 | 26 37 71 | yüzey |
| 26 52 41 | 24 34 74 | alt sayfa |
| 14 26 20 | 12 18 38 | alt/yan menü |
| 5 10 7 | 5 8 18 | gölge |
| 199 203 184 | 201 207 227 | metin |
| 107 127 103 | 138 149 188 | soluk |
| 232 88 74 | 239 68 68 | risk |
| 252 162 67 | 251 191 36 | yağ/uyarı |

Hex: #1A3429→#18224A, #213F33→#1E2B55, #2B4A3B→#2A3A6B, #1E3A2E→#1A2547, #3E5A3F→#2E3B63, #C8D05A→#FF7A59, #0F1F17→#101833, #0D120E→#0A0F1F, #CED761→#FF9877, #E6E9DA→#EEF1FA, #6B7F67→#8A95BC, #C7CBB8→#C9CFE3.

Dosyalar: `css/app.css`, `js/views/vucut.js` (manken gradyanları ve hayalet), `index.html` (theme-color), `manifest.webmanifest` (theme_color, background_color), `.github/workflows/android.yml` (ic_launcher_background), `capacitor.config.json` (backgroundColor).

## Değişmeyecekler
Anlamı renkte olan skalalar aynen kalır: BKİ skalası, besin yoğunluğu (yeşil/sarı/turuncu), bel/boy riski. Bunlar evrensel trafik ışığı mantığında.
