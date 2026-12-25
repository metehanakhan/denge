# Üçüncü taraf varlıklar ve lisanslar

## Yemek resimleri — uygulama sahibinin ürettiği resimler

`js/yapayGorsel.js` içinde kayıtlı yemek resimlerini uygulamanın sahibi Google Gemini ile kendisi üretti ve uygulama için verdi (25 Aralık 2026'dan beri). Kesimi ve boyutları `tools/tabak-kirp.py` ile bu depoda yapılır. Üçüncü taraf fotoğrafı değildir; ekranda kaynak satırı ve "temsilî" yazısı taşımaz. Dosya dosya liste: `docs/gorsel/KAYNAKLAR.md` ("Yapay zekâ üretimi" satırları). Hazır menülerin afiş fotoğrafları (`img/menu/`, kayıt `js/menuAfis.js`) da aynı yolla üretildi, kendi üretimimizdir.

Uygulamada hâlâ duran Pexels, Unsplash ve Wikimedia Commons fotoğrafları kendi lisanslarıyla ve ekrandaki künyeleriyle kalır; yerlerine yeni resim geldikçe dosyaları ve künyeleri birlikte kalkar. CC BY ve CC BY-SA fotoğrafta künye, fotoğraf uygulamada olduğu sürece zorunludur.

## Onest — arayüz yazı tipi (SIL Open Font License 1.1)

Uygulamanın gövde yazıları ve rakamları Onest değişken yazı tipiyle (kalınlık 100–900) gösterilir (Prompt R, Archivo'nun yerine).

- **Lisans:** SIL Open Font License, Version 1.1. Metin: `fonts/ONEST-OFL.txt`.
- **Dosyalar:** `fonts/onest-latin.woff2`, `fonts/onest-latin-ext.woff2` (Latin ve Latin genişletilmiş alt kümeleri); Android widget'ları için rakam ve Türk alfabesine alt kümelenmiş `native/android/widget/res/font/wg_onest_ince.ttf` (300) ve `wg_onest_kalin.ttf` (600).

## Unbounded — karşılama yazısı (SIL Open Font License 1.1)

Yalnız karşılama yazısı, kurulumun "Hoş geldin" ve "Planın hazır" başlıkları ve kilometre taşı kutlamaları Unbounded 600 ile yazılır.

- **Lisans:** SIL Open Font License, Version 1.1. Metin: `fonts/UNBOUNDED-OFL.txt`.
- **Dosyalar:** `fonts/unbounded-600-latin.woff2`, `fonts/unbounded-600-latin-ext.woff2` (ağırlık 600, Türk alfabesi, rakamlar ve noktalamayla alt kümelenmiş).

## MakeHuman — 3B manken gövdesi ve şekil hedefleri (CC0 1.0)

Vücut ekranındaki 3B manken görselleri (`img/manken/`) MakeHuman topluluğunun varlıklarından üretildi.

- **Lisans:** CC0 1.0 Evrensel (kamu malı). MakeHuman deposunun kökündeki `LICENSE.md`, bölüm *C. The license for the bundled assets*: varlıklar Eylül 2020'den beri açıkça CC0 olarak yayımlanmıştır; ticari kullanım dahil serbesttir, atıf zorunlu değildir. Biz yine de kaynağı belirtiyoruz.
- **Depo:** https://github.com/makehumancommunity/makehuman (dal `master`)
- **Telif geçmişi (dosya başlıklarından):** Manuel Bastioni (2014), 2016'da ekibe devredildi; Data Collection AB, Joel Palmius, Jonas Hauquier (2020) — CC0 ile kamu malına bırakıldı.

Kullanılan dosyalar (`makehuman/data/` altında):

| Dosya | Ne için |
|---|---|
| `3dobjs/base.obj` | Temel gövde (yalnızca `body` grubu; `helper-*` ve `joint-*` atıldı, eklem noktaları ölçü işaretleri için okundu) |
| `targets/macrodetails/{caucasian,african,asian}-{male,female}-young.target` | Cinsiyet ve yaş (genç); üç etnik hedef eşit karıştırıldı |
| `targets/macrodetails/universal-{male,female}-young-averagemuscle-{min,max}weight.target` | Kilo makrosu |
| `targets/measure/measure-{neck,bust,waist,hips,upperarm,thigh,calf,wrist}-circ-{incr,decr}.target` | Bölge çevrelerini başvuru değerlerine oturtma |
| `targets/stomach/stomach-pregnant-incr.target` | Merkezî yağlanmada karın çıkıntısı (sınırlı ağırlıkla) |

Üretim hattı: `tools/manken/` (yalnızca derleme aracı; uygulamaya çalışma anında hiçbir 3B kütüphane girmez). Kaynak dosyalar `tools/manken/indir.py` ile `tools/manken/kaynak/` altına indirilir ve depoya eklenmez.

Render aracı: Blender 4.2 LTS (GPL; yalnızca derlemede kullanılan program, çıktılarına lisans yüklemez).

Mezura şeridi dokusu, kıyafet maskesi ve ışık düzeni bu projede üretildi.

## APK eklentileri: sesle yazma ve simge kısayolları (1.15.0, Z1a ve Z1b)

Yalnız Android APK'ya derlenir; web sürümü bu paketleri yüklemez (eklenti yoksa eski yol çalışır). Sürümler `package-lock.json`'da sabit.

| Paket | Sürüm | Lisans | Ne için |
|---|---|---|---|
| `@capgo/capacitor-speech-recognition` | 8.6.0 | MPL-2.0 | Tek satırda yaz kutusundaki mikrofon (`js/ses.js`) |
| `@capawesome/capacitor-app-shortcuts` | 8.0.3 | MIT | Simgeye uzun basınca dört kısayol (`js/kisayol.js`) |

- **MPL-2.0:** dosya düzeyinde copyleft. Eklentiyi değiştirmeden kullanıyoruz; kaynak: https://github.com/Cap-go/capacitor-speech-recognition
- **MIT:** https://github.com/capawesome-team/capacitor-plugins (paket `app-shortcuts`).
- Kısayol simgeleri projenin kendi simge setinden (`js/simgeler.js`) `tools/android_hazirla.py` ile üretilir.

## Yemek fotoğrafları — Pexels License (G penceresi)

Tarif ve besin ayrıntı ekranlarındaki yemek fotoğrafları (`img/yemek/`) Pexels'ten indirildi ve `tools/gorsel-hazirla.py` ile tek tip sete çevrildi (tabak dekupesi, ortak ölçek, gölge, hafif renk eşitlemesi; içerik değişmedi). Karşılama ekranındaki tabak da bu settendir (`avokadolu-salata.webp`, Lisa Fotios).

- **Lisans:** Pexels License (https://www.pexels.com/license/). Ücretsiz; atıf zorunlu değil, düzenlemeye izin verir. Biz yine de her fotoğrafçıyı adıyla yazıyoruz.
- **Tam kayıt:** `docs/gorsel/KAYNAKLAR.md` (dosya, kaynak sayfa, fotoğrafçı, lisans, indirme tarihi).
- **Zeminler** (`img/yemek/zemin-*.webp`) bu projede üretildi.

## Paketli ürünlerin ortak tür görselleri (1.20.2)

Paketli ürünler ambalaj fotoğrafı göstermez. Her ürün, türünü anlatan ambalajsız ortak bir görsel alır (çikolata parçaları, bir avuç fındık, bir kâse yoğurt); ürün ayrıntısında altında "Temsilî görsel" yazar. Marka ve ürün adı yalnız yazıda geçer.

- **Dosyalar:** `img/urun/tur/<görsel>.webp` (320×320, saydam zemin, en çok 24 KB).
- **Tam kayıt:** `tools/veri/urun-tur.json`, `gorseller`: her görselin kaynak dosyası, kaynak sayfası, fotoğrafçısı ve lisansı.
- **İzinli lisanslar:** Pexels License (https://www.pexels.com/license/), Unsplash License (https://unsplash.com/license), CC0 1.0 ve kamu malı. Atıf zorunlu değil, düzenlemeye izin verirler. CC BY, CC BY-SA, market, marka sitesi ve kaynağı bilinmeyen görsel bu klasöre girmez.
- **Üretim:** `tools/urun-tur-gorsel.py`, `img/yemek/` altındaki aynı lisanslı fotoğraflardan (dekupe, kırpma, garnitür çıkarma, renk düzeltme, ortak ölçek ve gölge).
- **`icecek-*`:** bardakta içecek görselleri bu projede üretilen render'lardır; üçüncü taraf fotoğrafı içermez.
- **Kiloa 3B render:** sözlükte `uretim` alanı "Kiloa 3B render" olan görseller (gofret, bisküvi, makarna, kuru bakliyat gibi) bu projede `tools/render/urun.py` ile modellendi ve Blender (yalnız derleme aracı, uygulamaya girmez) ile çekildi. Hazır model, doku, fotoğraf, marka kalıbı, logo ya da kabartma yazı kullanılmadı; lisans: kendi üretimimiz.
- **Denetim:** `tests/lisans.test.mjs`, `img/urun/` altında kaydı ya da izinli lisansı olmayan dosya bulursa düşer.
- **Görseli olmayan türler:** `docs/gorsel/EKSIK_URUN.md`. Bu ürünler adın yazdığı renkli kartı gösterir.

## Marka ürünlerinin besin değerleri: Open Food Facts (ODbL 1.0)

Paketli marka ürünlerinin 100 g/ml başına besin değerleri, içindekiler ve alerjen bilgisi Open Food Facts'ten alındı. İndirme tarihi 17 Aralık 2026. Yalnız veri kullanılır; **fotoğraf kullanılmaz**.

- **Kaynak:** Open Food Facts, https://world.openfoodfacts.org, © Open Food Facts katkıcıları.
- **Veri lisansı:** Open Database License (ODbL) 1.0, https://opendatacommons.org/licenses/odbl/1-0/. Tek tek ürün kayıtları Database Contents License 1.0 kapsamında. Türetilmiş listeler (`tools/veri/urun-manifest.json`, `js/paketli.js`, `js/urunDetay.js`) aynı lisansla, kaynağı belirtilerek yayımlanır.
- **Ürün başına atıf:** ürün ayrıntısında "Kaynak: Open Food Facts katkıcıları (ODbL)" satırı ve indirme tarihi durur; `kaynak` alanı ürün sayfasını gösterir.
- **Markalar:** ürün adları marka sahiplerinindir; yalnız ürünü tanıtmak için yazıyla geçer, Kiloa'nın marka sahipleriyle bağı yoktur.
- **Doğruluk:** OFF gönüllü katkıyla tutulur; değerler etiketle tutarlılık süzgecinden geçirildi (kcal ≈ 4·P + 4·K + 9·Y, ±%15) ama etiketin kendisi her zaman önceliklidir.

## Çıkarılan görseller (22 Aralık 2026)

Market ve marka sitelerinden alınmış ürün fotoğrafları yeniden yayın izni olmadığı için, Open Food Facts ambalaj fotoğrafları (CC BY-SA 3.0) ise tek tip görünüm kararıyla uygulamadan çıkarıldı. Bu fotoğrafları indiren ya da seçen araçlar (`tools/urun-gorsel-market.py`, `tools/urun-secim.py`, `tools/urun-gorsel-bul.py --uygula`) artık kararı yazıp durur.

## Türkiye turu: il sınırları (Apache License 2.0)

Türkiye turu haritasındaki 81 ilin sınırları `js/turkiyeIller.js` içindedir.

- **Kaynak:** alpers/Turkey-Maps-GeoJSON, https://github.com/alpers/Turkey-Maps-GeoJSON. **Lisans:** Apache License 2.0, metin: `docs/turkiye/IL-SINIRLARI-APACHE-2.0.txt`.
- **Değişiklik:** koordinatlar ölçeklendi ve yuvarlandı, çok küçük adacıklar çıkarıldı.
- **Göller:** haritadaki göllerin kıyıları (`js/turkiyeGol.js`) bu proje için elle girildi: bilinen koy, burun ve kasabaların yerinden, ölçülmüş kıyı verisi değildir. Hazır harita ya da kıyı dosyası kullanılmadı.
- **Dağlar:** `img/dag/*.webp` kendi üretimimizdir (`tools/daglar/ciz.py`): biçimler bilinen yükseklik, doruk sayısı ve yan doruk yönünden elle yazıldı, üç boyutlu çizdirildi. Ölçülmüş yükseklik verisi, fotoğraf ya da hazır çizim kullanılmadı. Yerler Vikipedi, MTA TürkVolc ve KÜRE Ansiklopedi'deki koordinatlarla karşılaştırıldı; sıradağların hattı Vikipedi, GeoNames, Doğa Derneği (Geyik ve Bolkar Dağları) ve Key Biodiversity Areas (Beydağları, Munzur, Tahtalı) sayfalarındaki koordinat ve yön bilgisine göre, dorukların arası elle girildi (24 Aralık 2026).
- **Yer adları:** goturkiye.com ve ktb.gov.tr'deki "gezilecek yerler" listeleri; Dünya Mirası yılları ktb.gov.tr'deki liste ve Vikipedi'nin Türkiye Dünya Mirası listesiyle karşılaştırıldı (23 Aralık 2026). Ekrana yalnız kaynağı görülen cümle yazılır, ötekilerde yalnız yerin adı durur.
- **Türkiye turu, bitiş posteri:** `img/kutlama/poster.webp` kendi üretimimizdir (`tools/poster`). Kıyı ve il sınırları yukarıdaki sınır dosyasındandır; dağların yeri ve yüksekliği bilinen doruk ve ovalardan elle girildi (`yuk.py`), kıvrımlar aşınma benzetimiyle hesaplandı. Ölçülmüş yükseklik verisi ya da fotoğraf kullanılmadı.
- **Türkiye turu, dolu afiş:** `img/kutlama/poster-altin.webp`, uygulamadaki kendi gezi yeri çizimlerimizden (302 yer) hesaplanan kabartmadır (`tools/poster/afis.py`, `rel.c`, `afisrenk.py`).
- **Kutlamadaki Dünya:** `js/dunyaKara.js` kara sınırları Natural Earth 1:110m verisidir (kamu malı).
- **Türkiye turu, gezi yerleri:** illerin içindeki yerlerin adları ve tek cümlelik bilgileri `js/turkiyeGeziYer.js` içindedir. Kaynaklar: goturkiye.com, ktb.gov.tr, TDV İslâm Ansiklopedisi, UNESCO Dünya Mirası sayfaları, Vikipedi ve (Japon Bahçesi için) Japonya'nın Türkiye Büyükelçiliği tanıtım metni (23 Aralık 2026). Metinler kendi cümlemizdir; kaynağı görülmeyen bilgi yazılmaz. Resimlerin ve damgaların tümü kendi SVG çizimimizdir, fotoğraf ya da hazır çizim kullanılmadı.
- **Mesafeler:** il merkezleri arasında kuş uçuşu (`js/turkiyeRota.js`), karayolu uzunluğu değildir.
- **Çizimler:** manzaralar, damgalar, harita süsleri ve pasaport kendi çizimimiz.

## Spor hareketlerinin antrenörleri: Microsoft Rocketbox (MIT)

`medya/hareket/` altındaki klipler ve durağan kareler Microsoft Rocketbox karakterleriyle (`Sports_Female_02`, `Sports_Male_04`) Blender'da üretildi. Hareketler, kas çizimi, oda, sandalye, lastik ve step bizim yazdığımız kodla kurulur (`tools/hareket/uret.py`).

- **Kaynak:** Microsoft Rocketbox Avatar Library, https://github.com/microsoft/Microsoft-Rocketbox
- **Lisans:** MIT. Ticari kullanım, değiştirme ve uygulama içinde dağıtma serbest; telif ve izin yazısı korunur: "Copyright (c) 2020 Microsoft"
- Karakter dosyaları depoya girmez; `tools/hareket/indir.sh` kaynağından çeker. Üretim aracı Blender (GPL) yalnız araçtır, çıktıları lisansından etkilenmez.

## Bilgi kartlarının sahneleri (Kiloa 3B render)

`img/kart/` altındaki 124 sahne bu projede `tools/kart/` koduyla modellendi ve Blender'da çekildi: sofralar, eşyalar, odalar, bitkiler ve doğa kendi modelimiz; dışarıdan fotoğraf, doku ya da hazır model yok. İnsan ve el görünen sahnelerdeki kişiler yukarıdaki Microsoft Rocketbox karakterleridir (MIT, aynı telif yazısı geçerli). Resimlerde marka, logo ve yazı bulunmaz; sayılar ve etiketler uygulamada çizilir (`js/hikayeCizim.js`).

## Kas haritası: BodyParts3D (CC BY 4.0)

Antrenman ekranındaki kas haritaları (`medya/hareket/*-harita.webp`) BodyParts3D'nin kas modellerinden üretildi.

- **Atıf:** BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.
- **Lisans sayfası:** https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html (22 Aralık 2026'da okundu). Ticari kullanım, değiştirme ve dağıtma serbest; atıf gerekir.
- **Yaptığımız değişiklikler:** ağlar sadeleştirildi, kadın ve erkek antrenörün bedenine oturtuldu, yeniden renklendirildi (`tools/hareket/anatomi.py`, `harita.py`).
- Dosyalar GitHub'daki bir kopyadan çekilir (`tools/hareket/anatomi_indir.sh`). O kopyada eski lisans yazısı (CC BY-SA 2.1 Japonya) durur; hak sahibinin güncel sayfası CC BY 4.0 der. Model dosyaları depoya girmez.

## Giyinik mankenler: MakeHuman gövdesi (CC0)

`img/giyim/` altındaki mankenler, giysiler ve ölçüm sahneleri bu projede `tools/giyim/` koduyla üretildi: gövde MakeHuman'ın temel ağı ve ölçü hedefleridir (CC0, atıf gerekmez), giysiler kumaş benzetimiyle o gövdeye bizim giydirdiğimiz kendi modelimiz, çekim Blender Cycles. Dışarıdan giysi modeli, doku ya da fotoğraf yok.

## Beden hesabının verisi

- **NHANES 2017-2020 ve 2021-2023** (CDC, ABD kamu malı): kadın kalça ve karın katsayıları.
- **ANSUR I (1988) ve ANSUR II (2012)** (ABD ordusu, kamu malı): boyun, kol, iç bacak, kadın göğüs ve doğal bel katsayıları.
- **bodyfat** (Johnson 1996, StatLib): erkek göğüs, karın, kalça katsayıları. **bdims** (Heinz ve ark. 2003): yalnız deneme.

Uygulamaya yalnız hesaplanmış katsayılar girer; ham veri depoda tutulmaz.
