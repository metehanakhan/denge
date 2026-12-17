# 120/mebran teslim notu (Mebran eğitimi, 17-18 Aralık gecesi)

Dal: `120/mebran` (worktree `mebran-120`). Push, etiket ve APK yok. Arayüzde yeni görsel öğe yok; yalnız sohbet metinleri,
çipler ve `kiloa:mebranTur` olayı. Tasarım: `docs/tasarim/MEBRA.md` §19 ve §20 (ONAY BEKLİYOR).

## Biten işler

1. **Ürün içeriği, katkılar, senaryolar** (§19): 15 senaryo zinciri, 47 hazır soru, 15 etiket ve diyetisyen konusu, katkı cevabı.
2. **Ürün grubu ve gerçek içerik alanları**: manifest ve katkı sözlüğü `claude/urun-gorselleri-033323` dalından (b97ecdcc).
   Takas ve benzer önerileri ürünün `grup` alanı varsa aynı grupta, yoksa eski kuralla. İçerik soruları beş gerçek üründe
   test edildi (beyan ve çıkarım ayrı söylenir; "bilinmiyor" palm yağı uydurulmaz). Katkı sözlüğü (137 kod)
   `js/mebraKatkiSozluk.js`'e üretilir (`node tools/mebra-katki-uret.mjs`), elle yazılmış 67 kodla birleşir: toplam 147.
3. **Bilgi birikimi**: `js/mebraBilgiGunluk.js` 61 yeni konu (mikro besin, yaş grupları, mitler, pişirme, dışarıda, spor,
   kafein, alkolün kalorisi, gündelik yaşam); 184 derlem satırı.
4. **Kimlik ve genel sohbet**: "Seni kim tasarladı?" cevabı "Beni Metehan Akhan tasarladı." ile başlar (ad tek sabitte:
   `js/asistanAd.js` `TASARIMCI`); kimsin, yapay zekâ, insan mısın, nerede çalışıyorsun, neden bu ad; bugün çok iyiydi, motive et,
   günün sözü.
5. **Soruyla dönüş**: "Ne yesem?" (öğün), "Kilo veremiyorum" (hafta, tartı, kayıt, sonra plato rehberi), "Menü hazırla"
   (bugün, yarın, hafta), "Bu ekran ne işe yarar?" (ekran), spor günü (saat), dışarıda yemek (öğün). Durum `baglam.akis`.
6. **Sohbetle plan**: yedi soruluk haftalık menü görüşmesi, 7 günlük menü (taban ve açık sınırı korunur, tekrar sınırlı, sokak
   yemeği yok), kaydetmeden önce onay, "Haftalık menüm", alışveriş listesi; "Bugünü planla", spor günü, günü dengele.
7. **Ekran anlatımı ve tur**: yedi ekran, "Bana göster" çipi `kiloa:mebranTur` olayını yayar (`js/mebraEkran.js`), "Bu ekran"
   bulunulan ekrandan; "Uygulamayı tanıt", "Bana tur at"; kavram sorularından sonra da "Bana göster".
8. **Gündelik ve kıyafet**: "Kilo verince beden ne zaman düşer?" beden takvimine, "Hangi beden alayım?", "Pantolonum bol
   geldi" beden motoruna; iş yeri, sıcak ve soğuk hava "ne yesem" soruları bilgi konusuna.

## Yetişmeyenler ve notlar

- Manifestte (b97ecdcc) `grup` alanı henüz yok; kod hazır, grup gelince kendiliğinden çalışır.
- İçerik alanları (`icindekiler`, `alerjenler`...) `js/paketli.js`'e geçmedikçe uygulamada ürün içeriği "henüz yok" der;
  `tools/paketli-uret.mjs` alanları taşımalı (bu dalın işi değil).
- Kaydedilen haftalık menü `s.mebra.haftalikMenu`'de; Planım ekranında gösterilmesi Planım sahibinin işi.
- Tur motoru (`js/mebraTur.js`) bu dalda yok; olay dinleyicisi yoksa çip zararsız.
- `tests/mebra-117.test.mjs` "kutlama" testi tarihe bağlı ve bu daldan önce de kırık (demo verisi 7 Aralık).

## Sayılar ve testler

- Bilgi bankası: 15 (etiket ve katkı) + 61 (gündelik) + 2 (ekran kavramı) yeni konu. Katkı: 147 kod.
- Senaryo zinciri: 18 (15 + 3). Soruyla dönüş akışı: 8 (ne yesem, kilo veremiyorum, menü hazırla, bu ekran, spor günü,
  günü dengele, ne giysem, bana göster) + 7 soruluk haftalık menü görüşmesi.
- Hazır soru: 47 (§19) + 27 (§20). Ekran anlatımı: 7.
- Derlem: 263 (§19) + 184 (bilgi) + 178 (sohbet, plan, ekran, kıyafet) yeni satır; toplam anlama 1630/1631 (%99,9).
- Testler (`node --test tests/mebra*.test.mjs tests/dil.test.mjs tests/simge.test.mjs tests/tanimsiz.test.mjs
  tests/katalog.test.mjs tests/beden-sohbet.test.mjs`): 278 geçti, 1 kalan (mebra-117 kutlama, tarihe bağlı, eskiden beri).
  `node tools/hamile-tarama.mjs` temiz.

## Nerede kaldım

Son kararlı commit `120/mebran` dalında. Akışlar ve testler tamam; yarım akış yok.
