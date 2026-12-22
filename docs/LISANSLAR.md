# Üçüncü taraf varlıklar ve lisanslar

## Onest — arayüz yazı tipi (SIL Open Font License 1.1)

Uygulamanın gövde yazıları ve rakamları Onest değişken yazı tipiyle (kalınlık 100–900) gösterilir (Prompt R, Archivo'nun yerine).

- **Lisans:** SIL Open Font License, Version 1.1. Metin: `fonts/ONEST-OFL.txt`.
- **Dosyalar:** `fonts/onest-latin.woff2`, `fonts/onest-latin-ext.woff2` (Latin ve Latin genişletilmiş alt kümeleri).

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

Tarif ve besin ayrıntı ekranlarındaki yemek fotoğrafları (`img/yemek/`) Pexels'ten indirildi ve `tools/gorsel-hazirla.py` ile tek tip sete çevrildi (tabak dekupesi, ortak ölçek, gölge, hafif renk eşitlemesi; içerik değişmedi).

- **Lisans:** Pexels License (https://www.pexels.com/license/). Ücretsiz; atıf zorunlu değil, düzenlemeye izin verir. Biz yine de her fotoğrafçıyı adıyla yazıyoruz.
- **Tam kayıt:** `docs/gorsel/KAYNAKLAR.md` (dosya, kaynak sayfa, fotoğrafçı, lisans, indirme tarihi).
- **Zeminler** (`img/yemek/zemin-*.webp`) bu projede üretildi.

## Marka ürün görselleri ve besin değerleri — Open Food Facts (ODbL 1.0, CC BY-SA 3.0)

Paketli marka ürünlerinin (cips, çikolata, gofret, bisküvi, kraker, kek, dondurma, içecekler, bar, kuruyemiş, yoğurt, kefir, protein ürünleri, hazır kahve, bitki çayı) görselleri ve 100 g/ml başına besin değerleri Open Food Facts'ten alındı. İndirme tarihi 17 Aralık 2026.

- **Kaynak:** Open Food Facts, https://world.openfoodfacts.org — © Open Food Facts katkıcıları.
- **Veri lisansı:** Open Database License (ODbL) 1.0, https://opendatacommons.org/licenses/odbl/1-0/. Tek tek ürün kayıtları Database Contents License 1.0 kapsamında. Türetilmiş liste (`tools/veri/urun-manifest.json`) aynı lisansla, kaynağı belirtilerek yayımlanır.
- **Görsel lisansı:** Creative Commons Attribution-ShareAlike 3.0 (CC BY-SA 3.0), https://creativecommons.org/licenses/by-sa/3.0/. Uygulamaya giden değerler `js/paketli.js`'tedir (`tools/paketli-uret.mjs` üretir). Görseller OFF'un seçili ön yüz kırpmasıyla kesildi, kısa kenarı 256 px olacak biçimde küçültüldü ve WebP'ye sıkıştırıldı; içerik değiştirilmedi. Değiştirilmiş görseller (`img/urun/`) de CC BY-SA 3.0'dır.
- **Ürün başına atıf:** manifestte her ürünün `kaynak` (OFF ürün sayfası) ve `yukleyici` (görseli yükleyen OFF kullanıcısı) alanları var. Uygulamada ürün ayrıntısında "Görsel ve veri: Open Food Facts (CC BY-SA / ODbL)" satırı gösterilmeli.
- **Markalar:** ürün adları ve ambalaj görselleri marka sahiplerinindir; yalnız ürünü tanıtmak için gösterilir, Kiloa'nın marka sahipleriyle bağı yoktur.
- **Doğruluk:** OFF gönüllü katkıyla tutulur. Kendi içinde tutması (kcal ≈ 4·P + 4·K + 9·Y) değerin doğru olduğunu göstermez; bu yüzden Türkçe etiketle karşılaştırılmayan ürün ekranda "etiketle karşılaştırılmadı" diye yazar. Denetim: `docs/besin/BESIN_DENETIMI.md`.
- **Üretim:** `tools/urun-indir.py` (Python + Pillow, yalnız derleme aracı). Keşif search.openfoodfacts.org, ayrıntı `world.openfoodfacts.org/api/v2/product/<barkod>`, ham görseller OFF'un AWS açık veri kovasından. Ham indirmeler `urun-kaynak/` altındadır ve depoya girmez.
