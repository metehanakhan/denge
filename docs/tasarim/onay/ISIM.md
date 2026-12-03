# Uygulamanın adı: Kiloa (kullanıcı kararı, 3 Aralık)

"Denge" markası her yerde **Kiloa** olur. Alt başlık: **Kişisel Kilo Koçu**. Yalnız görünen ad değişir; telefondaki veri, yedekler ve güncelleme zinciri bozulmaz.

## Değişmeyecekler (veri kaybı ya da güncelleme kırılır)

- `appId` `io.github.denge.saglik`, imza anahtarı ve keystore dosya adı. Aynı kimlik ve imza olduğu için 1.13.x'in üstüne kurulur, veriler kalır.
- GitHub deposu ve Pages adresi (`metehanakhan.github.io/denge`). Depo adı değişirse PWA'nın adresi ve servis çalışanı kapsamı değişir.
- localStorage ve IndexedDB anahtarları (`denge.v1`, `denge.manken`, `denge.mezura`, `denge.kurulum`, `denge.saglik` vb.).
- Servis çalışanı önbellek adı `denge-vX.Y.Z`. `android.yml` sürümü buradan okuyor (`grep -oP "denge-v\K..." sw.js`). Değiştirirsen ikisini birlikte değiştir. Önerim dokunmaman.
- Koddaki tanımlayıcılar ve dosya adları (`js/...`).

## Değişecekler

| Yer | Yeni |
|---|---|
| `manifest.webmanifest` | `name`: "Kiloa — Kişisel Kilo Koçu", `short_name`: "Kiloa" |
| `capacitor.config.json` | `appName`: "Kiloa" |
| Android `strings.xml` | `app_name` ve `title_activity_main`: "Kiloa". `android_hazirla.py` ya da CI bunu üretiyorsa kaynağı orada değiştir. |
| `index.html` | `<title>Kiloa</title>` ve varsa `apple-mobile-web-app-title`, `application-name` |
| Yan menü logosu, Hakkında (`daha.js` "marka") | "Kiloa", altında küçük "Kişisel Kilo Koçu" |
| Bütün arayüz metinleri, hikâyeler (`hikayeler.js`, `content.js`), bildirimler, Health Connect izin açıklaması, kurulum, uyarılar, rapor başlığı ("Kiloa, sağlık özeti"), paylaşım görselleri | Marka olan her "Denge" |
| `UYARI_KARTLARI.md` böbrek seçici | "Kiloa önerisi / Doktorumun önerisi" |
| `privacypolicy.html`, README, CLAUDE.md başlığı, TELEFON_TESTI | Kiloa |
| APK dosya adı (`android.yml`) | `kiloa-X.Y.Z.apk`. `surum.js` `.apk` uzantısına baktığı için güncelleme denetimi bozulmaz, yine de dene. |
| Kullanıcının gördüğü dosya adları | `kiloa-yedek-YYYY-AA-GG.json`, `kiloa-rapor-...pdf`, CSV ve paylaşım görselleri `kiloa-...` |
| Otomatik yedek klasörü | `Belgeler/Kiloa`. Geçiş: ilk açılışta yeni klasöre yaz; eski `Belgeler/Denge` içindeki yedekleri silme. "Yedekten geri yükle" iki klasörü de listelesin. Son 4'ü tutma kuralı yalnız yeni klasörde işlesin. İçe aktarma `denge-yedek-*` adlı dosyaları da kabul eder. |

## Dikkat: "denge" bir de sözcük

Marka olmayan "denge" kalır: "enerji dengesi", "su dengesi", "dengeli beslen" gibi. Kör bul-değiştir yapma, her eşleşmeye bak.

## Dikkat: Türkçe ekler değişir

"Denge" ince ünlüyle, "Kiloa" kalın ünlüyle biter. Ekleri elle düzelt:

| Eski | Yeni |
|---|---|
| Denge'ye / Denge’ye | Kiloa'ya |
| Denge'yi | Kiloa'yı |
| Denge'nin | Kiloa'nın |
| Denge'de | Kiloa'da |
| Denge'den | Kiloa'dan |
| Denge ile / Denge'yle | Kiloa ile / Kiloa'yla |

Kesme işareti uygulamadaki biçimle aynı kalsın (’ ya da ').

## Test

- `tests/isim.test.mjs`: `js/`, `index.html`, `manifest.webmanifest`, `privacypolicy.html` içinde **büyük harfle** "Denge" geçmez. İzin listesi: kod yorumları ve depo/Pages adresi.
- Aynı testte "Kiloa" ardından ince ünlülü ek (`Kiloa'ye`, `Kiloa'yi`, `Kiloa'nin`, `Kiloa'de`) geçmez.
- Duman testi: Hakkında'da "Kiloa", yan menüde "Kiloa", belge başlığı "Kiloa".
- Telefon: 1.13.3'ün üstüne kurulunca veriler duruyor, ana ekranda ad "Kiloa", eski Belgeler/Denge yedekleri geri yükleme listesinde görünüyor.
