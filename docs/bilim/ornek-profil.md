# Deniz profili: enerji motoru 2.0 çıktıları

Tarih: 1 Aralık 2026 · sürüm 1.9.0 · profil: erkek, 35 yaş, 181 cm, 114 kg, hedef 88 kg, hafif aktif (1,375), hız %0,75/hafta.
Sıra 20 (6 Aralık): profil yapay örnektir, kimsenin ölçüsü değil; sayılar 1.16.0 modülleriyle, tarih 1 Aralık 2026'ya sabitlenerek yeniden üretildi (aynı betik eski profille eski tablonun bütün sayılarını birebir verdi).
Sayılar gerçek modüllerle (`js/calc.js`, `js/enerji.js`) hesaplandı; simülasyon gerçek harcamayı 2.890 kcal, yazılan alımı 2.020 kcal, günlük tartı ve ilk 2 haftada ~2 kg su düşüşü varsayar.

## Bugün (kurulum günü, yalnızca formül)

| Değer | Sonuç | Not |
|---|---|---|
| BMR (Mifflin-St Jeor) | 2.101 kcal | §4 referansı korunuyor |
| Harcama (TDEE, formül) | 2.889 kcal | §4 referansı |
| Günlük hedef | **2.020 kcal** | açık 867 (tavan: 1.000 ve %30) |
| Protein | 142 g | referans kilo (BKİ 27) × 1,6 |
| Yağ oranı | %33,6 | ölçü yokken Deurenberg (BKİ + yaş) |
| 1 kg'ın enerjisi | 7.813 kcal | Forbes; sabit 7.700 yerine |
| Güven | formül | tartı ve kayıt biriktikçe veri moduna geçer |
| Beklenen varış (88 kg) | **~9 Kasım 2027** (49 hafta) | aralık: 28 Ağustos 2027 – 14 Mart 2028 |
| 88 kg'da bakım | ~2.530 kcal | Hall modeli |

Örnek ölçülerle (boyun 43, bel 118,5, karın 122, kalça 123 cm; Prompt Q senaryosu `tools/ornek-senaryo.mjs`, arayüzden kurulum):
Navy %35,6, RFM %34,3 → **%35,0** (ortalama); 1 kg ≈ 7.863 kcal. Hedef yine **2.020** (açık tavanı 867'de). Ölçüm > Sağlık'ta uyku apnesi sorusu çıkar (boyun 43, BKİ 34,8).

## Veri biriktikçe (simülasyon, gerçek harcama 2.890)

| Gün | Trend kilo | Kalman T ± sd | Güven | Hedef kaynağı | Hedef | Beklenen varış |
|---|---|---|---|---|---|---|
| 28 | 108,8 kg | 3.049 ± 194 | orta | karma (formül + veri) | 2.050 | 17 Eylül 2027 |
| 42 | 107,2 kg | 2.936 ± 105 | yüksek | veri | 2.060 | 26 Ağustos 2027 |
| 60 | 105,2 kg | 2.867 ± 88 | yüksek | veri | 2.010 | 30 Temmuz 2027 |

- T, 6. haftada gerçek harcamanın ±50 kcal içine iniyor. İlk 14 gün tartılarına su gürültüsü verildiği için erken tahmin abartılı kalmıyor.
- Hedef haftalık kontrolde (varsayılan pazartesi) değişir, en fazla ±150 kcal; açık hiçbir zaman 1.000 kcal'ı ve harcamanın %30'unu geçmez, taban 1.500 kcal.
- Varış tarihi başta karamsar (formül 2.889 + hız ayarı), veri geldikçe gerçek tempoya yaklaşır; Hall modeli kilo verdikçe harcamanın düştüğünü hesaba katar.

## Koç bu profilde ne zaman ne der?

- **28.–42. gün:** trend kaybı başlangıç kilosunun %2'si (2,3 kg) veya fazlasıysa kutlama; altındaysa "kayıt doğruluğu haftası".
- **Uyku:** son 14 gecede (en az 7 kayıt) ortalama 6,5 saatin altındaysa kart ve kalkış − 7,5 saat yatış önerisi.
- **Diyet molası:** 12 haftada bir ya da 6. haftadan sonra son 3 günde açlık 8+ bildirildiyse; molada hedef = harcama (T).
- **Aralıklı oruç:** yalnızca tercih; "zayıflatır mı?" hikâyesi Liu 2022'yi dürüstçe anlatır.

Yeniden üretmek için: profil ayarlarını yukarıdaki gibi kur ve `calc.plan()`, `calc.uyarlanabilirTdee()`, `calc.tahmin()` çağır (hesap testlerindeki `senaryo()` aynı varsayımları kullanır).
