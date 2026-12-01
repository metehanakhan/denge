# Vücut ekranı: 3B manken (Prompt V + V-ek)

Bütün görüntüler 2x (telefon 390×844 → 780×1688). Yeniden üretmek için: `python tools/manken/yap.py` (varlıklar, ~1,5 saat) ve `node tools/vucut3d-cekim.mjs once|sonra` (ekran görüntüleri), `python tools/manken/gif.py`.

## Varyantlar (2 cinsiyet × 16 kilo seviyesi, BKİ 20–42 eşit adım)

| | Önden | 3/4 (30°) |
|---|---|---|
| Erkek, koyu | [varyantlar-e-on-koyu.png](varyantlar-e-on-koyu.png) | [varyantlar-e-yan-koyu.png](varyantlar-e-yan-koyu.png) |
| Erkek, açık | [varyantlar-e-on-acik.png](varyantlar-e-on-acik.png) | [varyantlar-e-yan-acik.png](varyantlar-e-yan-acik.png) |
| Kadın, koyu | [varyantlar-k-on-koyu.png](varyantlar-k-on-koyu.png) | [varyantlar-k-yan-koyu.png](varyantlar-k-yan-koyu.png) |
| Kadın, açık | [varyantlar-k-on-acik.png](varyantlar-k-on-acik.png) | [varyantlar-k-yan-acik.png](varyantlar-k-yan-acik.png) |

Bu karşılaştırma görselleri render'ın ham hâlidir (nötr kil). Uygulamada koyu temada CSS ile lacivert-griye boyanır.

Ölçü doğrulaması (model çevreleri / başvuru, hacim BKİ'si, boyutlar): [dogrulama.md](dogrulama.md)

## Vücut ekranı: önce / sonra

| | Önce | Sonra |
|---|---|---|
| Telefon · koyu · dolu | [önce](vucut-once-telefon-koyu-dolu.png) | [sonra](vucut-sonra-telefon-koyu-dolu.png) |
| Telefon · açık · dolu | [önce](vucut-once-telefon-acik-dolu.png) | [sonra](vucut-sonra-telefon-acik-dolu.png) |
| Telefon · koyu · boş (ilk gün) | [önce](vucut-once-telefon-koyu-bos.png) | [sonra](vucut-sonra-telefon-koyu-bos.png) |
| Telefon · açık · boş | [önce](vucut-once-telefon-acik-bos.png) | [sonra](vucut-sonra-telefon-acik-bos.png) |
| Tablet · koyu · dolu | [önce](vucut-once-tablet-koyu-dolu.png) | [sonra](vucut-sonra-tablet-koyu-dolu.png) |

## Hareket (GIF, demo veri)

- [zaman.gif](zaman.gif): zaman kaydırıcısı 17 Ekim → bugün → "Hedefteki sen" (soluk, tahmini; etiketler ≈ değer)
- [dondur.gif](dondur.gif): parmakla döndürme (12 açı, 30°'de bir)
- [animasyon.gif](animasyon.gif): yeni tartı sonrası Vücut açılışı: 1,2 sn'de incelme, halkalar daralır, "−2,1 kg" etiketi belirip kaybolur

## Bölge kartları ("nasıl ölçülür"): önce / sonra

| Bölge | Önce | Sonra | Yakın çekim (doğru · yanlış, erkek) | Kadın |
|---|---|---|---|---|
| Boyun | [önce](kart-boyun-once.png) | [sonra](kart-boyun-sonra.png) | [görsel](yakin-e-boyun.png) | [görsel](yakin-k-boyun.png) |
| Omuz | [önce](kart-omuz-once.png) | [sonra](kart-omuz-sonra.png) | [görsel](yakin-e-omuz.png) | [görsel](yakin-k-omuz.png) |
| Göğüs | [önce](kart-gogus-once.png) | [sonra](kart-gogus-sonra.png) | [görsel](yakin-e-gogus.png) | [görsel](yakin-k-gogus.png) |
| Pazu | [önce](kart-kol-once.png) | [sonra](kart-kol-sonra.png) | [görsel](yakin-e-kol.png) | [görsel](yakin-k-kol.png) |
| Ön kol | [önce](kart-onkol-once.png) | [sonra](kart-onkol-sonra.png) | [görsel](yakin-e-onkol.png) | [görsel](yakin-k-onkol.png) |
| Bilek | [önce](kart-bilek-once.png) | [sonra](kart-bilek-sonra.png) | [görsel](yakin-e-bilek.png) | [görsel](yakin-k-bilek.png) |
| Bel | [önce](kart-bel-once.png) · [açık](kart-bel-once-acik.png) | [sonra](kart-bel-sonra.png) · [açık](kart-bel-sonra-acik.png) | [görsel](yakin-e-bel.png) | [görsel](yakin-k-bel.png) |
| Karın | [önce](kart-karin-once.png) | [sonra](kart-karin-sonra.png) | [görsel](yakin-e-karin.png) | [görsel](yakin-k-karin.png) |
| Kalça | [önce](kart-kalca-once.png) | [sonra](kart-kalca-sonra.png) | [görsel](yakin-e-kalca.png) | [görsel](yakin-k-kalca.png) |
| Uyluk | [önce](kart-uyluk-once.png) | [sonra](kart-uyluk-sonra.png) | [görsel](yakin-e-uyluk.png) | [görsel](yakin-k-uyluk.png) |
| Baldır | [önce](kart-baldir-once.png) | [sonra](kart-baldir-sonra.png) | [görsel](yakin-e-baldir.png) | [görsel](yakin-k-baldir.png) |

Yanlış örnekler: boyun, göğüs, karın, omuz, pazu → eğik şerit; bel → karın içe çekilmiş (ön duvar 5 cm geri); kalça, baldır, bilek → çok yukarıda; uyluk, ön kol → çok aşağıda.

## Cila (Prompt V2, v1.6.0)

Koordinatör incelemesindeki yedi madde. Önce/sonra görüntüleri 2x, [cila/](cila/) klasöründe (`-once` ekli olanlar v1.5.0).

| | Önce | Sonra |
|---|---|---|
| Erkek varyantlar, önden, koyu | [önce](cila/varyantlar-e-on-koyu-once.png) | [sonra](varyantlar-e-on-koyu.png) |
| Erkek varyantlar, önden, açık | [önce](cila/varyantlar-e-on-acik-once.png) | [sonra](varyantlar-e-on-acik.png) |
| Erkek varyantlar, 3/4, koyu | [önce](cila/varyantlar-e-yan-koyu-once.png) | [sonra](varyantlar-e-yan-koyu.png) |
| Kadın varyantlar, önden, koyu | [önce](cila/varyantlar-k-on-koyu-once.png) | [sonra](varyantlar-k-on-koyu.png) |
| Yakın çekim: bel (doğru · eğik · karın içeride) | [önce](cila/yakin-e-bel-once.png) | [sonra](yakin-e-bel.png) · [kadın](yakin-k-bel.png) |
| Yakın çekim: boyun (yüzey pürüzü) | [önce](cila/yakin-e-boyun-once.png) | [sonra](yakin-e-boyun.png) |
| Yakın çekim: kalça, uyluk, baldır | [kalça](cila/yakin-e-kalca-once.png) · [uyluk](cila/yakin-e-uyluk-once.png) · [baldır](cila/yakin-e-baldir-once.png) | [kalça](yakin-e-kalca.png) · [uyluk](yakin-e-uyluk.png) · [baldır](yakin-e-baldir.png) |
| Vücut ekranı, telefon koyu | [önce](cila/vucut-telefon-koyu-dolu-once.png) | [4 temel](cila/vucut-telefon-koyu-temel.png) · [tüm ölçüler](cila/vucut-telefon-koyu-tum.png) · [3/4, karın seçili](cila/vucut-telefon-koyu-34-karin-secili.png) |
| Vücut ekranı, telefon açık | [önce](cila/vucut-telefon-acik-dolu-once.png) | [4 temel](cila/vucut-telefon-acik-temel.png) · [tüm ölçüler](cila/vucut-telefon-acik-tum.png) |
| Vücut ekranı, tablet | — | [koyu](cila/vucut-tablet-koyu-temel.png) · [açık](cila/vucut-tablet-acik-temel.png) |
| Bel kartı (iki yanlış örnek) | [önce](cila/kart-bel-once.png) | [koyu](cila/bel-karti-telefon-koyu.png) · [açık](cila/bel-karti-telefon-acik.png) |

1. **Balon şort / uyluk (kritik).** Şort zaten gövde ağının kendisinde malzeme bölgesiydi; balon geometrinin kendisiydi. Erkek BKİ ≥ 33'te Newton çözücü kalça çevre hedefini alt sınıra (−2,0) dayayıp uyluk hedefini +2,2'ye şişiriyordu: kalça daralırken uyluk ortası dışa taşıyordu. Düzeltme `tools/manken/geometri.py`: bölge başına ağırlık sınırı (`SINIR`: uyluk −1,0…+0,6, kalça −0,4…+2,5), bacak dolgunluğu kilo makrosundan (erkekte BKİ 42 için kilo 1,7 → 1,95), erkek uyluk başvurusu `1,0×BKİ+30` → `0,85×BKİ+32` (BKİ 42'de 72 → 68 cm). 32 varyantın hepsi ±%6 toleransta (tek ⚠ v1.5.0'dan beri: BKİ 28,8 erkekte karın, çözülmeyen bölge). Komşu seviyeler arasında sıçrama yok (e08 → e09 kontrol edildi).
2. **Yüzey pürüzü.** Normaller içe aktarmada bmesh ile yeniden hesaplanıp tutarlı hâle getiriliyor; Subdivision Surface görünümde ve render'da seviye 2 (kalite 4), yumuşak gölgelendirme. Boyun/omuz yakın çekimindeki lekeler kayboldu.
3. **Işık ve malzeme.** Kil tene hafif alt yüzey saçılımı (ağırlık 0,12, ölçek 6 mm; mum gibi değil), kenar ışıkları biraz daha güçlü ve hafif soğuk. Şort/üst: mat koyu kumaş (pürüzlülük 0,88) ve ~3 mm'lik örgü pürüzü (gürültü tümsek, yalnızca kumaşta). Temas gölgesi uygulamada iki katmanlı CSS (koyu çekirdek + yumuşak yarı gölge). Tema başına ayrı render seti denenmedi: 3,6 MB'lık şerit setini ve ~2 saatlik render'ı ikiye katlıyor; ilk yük değişmese de çevrimdışı önbellek ve APK büyür. CSS tonlaması korundu.
4. **Halka kalabalığı.** Varsayılan: yalnızca boyun, bel, karın, kalça (bel ve karın ayrı yanlarda, etiket halkanın hizasında). "Tüm ölçüler" anahtarı 11 bölgeyi açar (tercih saklanır). Seçili bölge parlak ve kalın, diğerleri %35 opak; dokunulan halka seçili olur. Etiket çizgisi önce halkanın hizasında yatay dışarı, sonra dikey, sonra etikete gider (çapraz çizgi gövdenin üstünden geçmez); dikey parçalar iç içe kayar.
5. **Yanlış örnekler.** Bel: 1. örnek belirgin eğik şerit (önde aşağı, arkada yukarı, 22°) + sapmanın en büyük olduğu yeri gösteren kırmızı ok; 2. örnek içe çekilmiş karın, kırmızı halka ve uygulamada "Nefesini tutma" rozeti. Her yanlış görselde kırmızı ok ya da halka (Blender'da ekran düzleminde düz şekil, beyaz kontur). Eski hata da düzeldi: uyluk "çok aşağıda" örneği aslında şeridi leğen kemiğine çıkarıyordu, baldır "çok yukarıda" örneği aşağı kaydırıyordu (uzuv normali aşağı bakıyor).
6. **Etiketler** her zaman kullanıcının girdiği değer, boş bölge "Gir" (zaten böyleydi; halka konumu yalnızca görsel).
7. **Kontrol.** 16 + 16 varyant, ön ve 3/4, iki tema (varyant tabloları yukarıda); BKİ 30–40 erkek ve kadın yakından incelendi. Boyut: şerit en büyük 124 KB, ilk yük ≈ 278 KB (bütçe 800 KB).

Test: `tests/manken.test.mjs` (bel için iki yanlış örnek, 4/11 halka, etiket çizgisi yatay/dikey), duman testi "Vücut" adımı 4 halka → Tüm ölçüler → 11.

