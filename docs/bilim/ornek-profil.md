# Deniz profili: enerji motoru 2.0 çıktıları

Tarih: 1 Aralık 2026 · sürüm 1.9.0 · profil: erkek, 35 yaş, 188 cm, 120 kg, hedef 95 kg, hafif aktif (1,375), hız %0,75/hafta.
Sayılar gerçek modüllerle (`js/calc.js`, `js/enerji.js`) hesaplandı; simülasyon gerçek harcamayı 3.030 kcal, yazılan alımı 2.120 kcal, günlük tartı ve ilk 2 haftada ~2 kg su düşüşü varsayar.

## Bugün (kurulum günü, yalnızca formül)

| Değer | Sonuç | Not |
|---|---|---|
| BMR (Mifflin-St Jeor) | 2.205 kcal | §4 referansı korunuyor |
| Harcama (TDEE, formül) | 3.032 kcal | §4 referansı |
| Günlük hedef | **2.120 kcal** | açık 910 (tavan: 1.000 ve %30) |
| Protein | 153 g | hedef kilo × 1,6 |
| Yağ oranı | %32,6 | ölçü yokken Deurenberg (BKİ + yaş) |
| 1 kg'ın enerjisi | 7.839 kcal | Forbes; sabit 7.700 yerine |
| Güven | formül | tartı ve kayıt biriktikçe veri moduna geçer |
| Beklenen varış (95 kg) | **~6 Ekim 2027** (44 hafta) | aralık: 3 Ağustos 2027 – 23 Ocak 2028 |
| 95 kg'da bakım | ~2.690 kcal | Hall modeli |

Deniz'in ölçüleriyle (boyun 43, bel 118,5, karın 122, kalça 123 cm; Prompt Q senaryosu `tools/ornek-senaryo.mjs`, arayüzden kurulum):
Navy %34,4, RFM %33,2 → **%33,8** (ortalama); 1 kg ≈ 7.884 kcal. Hedef yine **2.120** (açık tavanı 910'da). Ölçüm > Sağlık'ta uyku apnesi sorusu çıkar (boyun 43, BKİ 34).

## Veri biriktikçe (simülasyon, gerçek harcama 3.030)

| Gün | Trend kilo | Kalman T ± sd | Güven | Hedef kaynağı | Hedef | Beklenen varış |
|---|---|---|---|---|---|---|
| 28 | 114,7 kg | 3.189 ± 194 | orta | karma (formül + veri) | 2.150 | 16 Ağustos 2027 |
| 42 | 113,0 kg | 3.077 ± 105 | yüksek | veri | 2.150 | 25 Temmuz 2027 |
| 60 | 110,9 kg | 3.006 ± 89 | yüksek | veri | 2.100 | 28 Haziran 2027 |

- T, 6. haftada gerçek harcamanın ±50 kcal içine iniyor. İlk 14 gün tartılarına su gürültüsü verildiği için erken tahmin abartılı kalmıyor.
- Hedef haftalık kontrolde (varsayılan pazartesi) değişir, en fazla ±150 kcal; açık hiçbir zaman 1.000 kcal'ı ve harcamanın %30'unu geçmez, taban 1.500 kcal.
- Varış tarihi başta karamsar (formül 3.032 + hız ayarı), veri geldikçe gerçek tempoya yaklaşır; Hall modeli kilo verdikçe harcamanın düştüğünü hesaba katar.

## Koç bu profilde ne zaman ne der?

- **28.–42. gün:** trend kaybı başlangıç kilosunun %2'si (2,4 kg) veya fazlasıysa kutlama; altındaysa "kayıt doğruluğu haftası".
- **Uyku:** son 14 gecede (en az 7 kayıt) ortalama 6,5 saatin altındaysa kart ve kalkış − 7,5 saat yatış önerisi.
- **Diyet molası:** 12 haftada bir ya da 6. haftadan sonra son 3 günde açlık 8+ bildirildiyse; molada hedef = harcama (T).
- **Aralıklı oruç:** yalnızca tercih; "zayıflatır mı?" hikâyesi Liu 2022'yi dürüstçe anlatır.

Yeniden üretmek için: profil ayarlarını yukarıdaki gibi kur ve `calc.plan()`, `calc.uyarlanabilirTdee()`, `calc.tahmin()` çağır (hesap testlerindeki `senaryo()` aynı varsayımları kullanır).
