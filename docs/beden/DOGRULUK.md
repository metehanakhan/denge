# Beden hesabının doğruluğu (24 Aralık 2026)

Ölçen: `node tools/beden-dogruluk/olc-hesap.mjs <veri klasörü>` (uygulamanın kendi hesabını çağırır, js/bedenHesap.js).
"Doğru beden": kişinin gerçek ölçüsüyle markanın resmî tablosundan okunan beden. Mezura payı 1,2 cm, giyilen kıyafet payı 2,5 cm.
Bu sayılar yalnız bizim içindir; uygulamada yüzde gösterilmez (kullanıcı, 24 Aralık: "Doğruluk yüzdesi olması saçma").

## Tam doğru beden (yüzde); parantezde en çok bir beden fark

| Ürün | Kişi | Eski hesap | Yalnız boy ve kilo | Giydiği beden de | Ölçüleri girilmiş |
|---|---|---|---|---|---|
| Üst (tişört, bluz) | Erkek | 44 | 65 (99) | 72 (100) | 85 (100) |
| | Kadın | 51 | 54 (97) | 65 (99) | 80 (100) |
| Gömlek | Erkek | 42 | 62 (98) | 62 (98) | 74 (99) |
| | Kadın | – | 53 (95) | 63 (99) | 81 (100) |
| Dış giyim | Erkek | 43 | 64 (99) | 71 (100) | 85 (100) |
| | Kadın | – | 53 (96) | 62 (99) | 80 (100) |
| Pantolon | Erkek | 55 | 60 (96) | 60 (97) | 82 (100) |
| | Kadın (sivil) | 18 | 63 (98) | 66 (99) | 84 (100) |
| Jean | Erkek | 38 | 42 (85) | 52 (94) | 72 (100) |
| | Kadın (sivil) | 2 | 48 (90) | 54 (92) | 73 (99) |
| Elbise | Kadın | yoktu | 67 (99) | 71 (100) | 85 (100) |

## Zayıf yerler
- Kadın üst, gömlek, dış giyim ve elbise yalnız ANSUR I ile (ABD ordusu, 1988) ölçüldü: açık sivil göğüs verisi yok.
- Sütyen: bant ölçülebilir, kup boy ve kilodan bulunamaz (kup doğru: dörtte bir). Uygulama sütyen bedeni söylemez.
- Kilo ölçüden sonra değiştiyse ölçü modelin eğimiyle taşınır; aynı kişiyi iki kiloda ölçen açık veri bulunamadığı için bu adımın
  doğruluğu ölçülmedi. 2 kilodan az farkta ölçüye dokunulmaz, çok farkta boy ve kilo tahmini de söz alır.
- Eski kadın pantolonu neden kötüydü: kadın tablolarındaki "bel" doğal beldir, hesap göbek hizasını veriyordu.

## Veri
- Erkek göğüs, karın, kalça, boyun: bodyfat (Johnson 1996, 250 sivil erkek), 5 katlı çapraz deneme.
- Kadın kalça ve karın: NHANES 2017-2020 ve 2021-2023 (CDC, kamu malı), 7417 sivil kadın. Doğal bel: ANSUR I.
- Kadın deneme: ANSUR I (kamu malı) ve bdims (Heinz ve ark. 2003, 260 sivil; yalnız denemede, uygulamaya girmez).
- Ölçüler arası bağıntı (js/bedenHesap.js `ILINTI`): aynı boy, kilo, BKİ ve yaştaki artıkların bağıntısı; erkek bodyfat, kadın
  ANSUR I ile bdims ortalaması. Bir yeri ölçmek ölçülmeyen yerin tahminini de düzeltir.
Ham veri depoda tutulmaz.
