# ONAY BEKLİYOR: 1.14.0 (A sekmesi, 3 Aralık)

Koordinatör incelemesi için. **Push, etiket, APK yapılmadı.** Onay gelince 1.14.0 olarak yayınlanacak (etiket `v1.14.0`, APK `kiloa-1.14.0.apk`, Pages).

## Kapsam

1. **HATALAR 1–6** (koordinatör denetimi 17:40).
2. **Uygulamanın adı Kiloa** (ISIM.md). Kimlikler (appId, depo, depolama anahtarları, `denge-vX.Y.Z`) değişmedi.
3. **UYARI_KARTLARI:** tek bileşen `kocKarti`, dört seviye; bütün eski uyarı kutuları buna geçti.
4. **GRAFIK "Bölge":** 7 bileşen, bütün grafik yerleri; dokun/kaydır, klavye, "Değerler" tablosu, açılış canlandırması.
5. **Koordinatör İncelemesi 1** (B: madde 1–6, 8; A: madde 6 etiket, 7 çekim aracı).
6. **Koordinatör İncelemesi 2** (A: madde 9, 10, 13; B: madde 11, 12).
7. **Koordinatör kararları 18:40:** Gün temasında amber yazı `#9A5B00`; geri yükleme metni "Belgeler/Kiloa ya da eski Belgeler/Denge klasöründen seç".
8. **Tansiyon grafiği (kullanıcı isteği: "dünyadaki kullanım gibi, uydurma öğe yok"):**
   - Düzen Apple Sağlık "Blood Pressure" ekranından (support.apple.com/122995): her ölçüm iki işaret (büyük daire, küçük elmas), aynı günün ölçümleri aynı sütunda, bağ çizgisi ve bant yok.
   - Başta dönemin büyük ve küçük aralığı, sağda 20 mmHg'lık eksen, altta gün sayılı kategori özeti ("Normal · 10 gün"), 1H / 1A / 3A seçici.
   - Renk ölçümün sınıfına göre (Omron BP Diary'deki gibi hedefe göre renk; Bölge renkleri), 130/85 kesikli (GRAFIK.md §7).
   - `aralikKapsul` yerine `tansiyonGrafigi`. Nabız ve uyku sayfalarına da son değer + durum + aralık başı.
9. **Hata:** hedef kutularında iki `style` özniteliği üretiliyordu; "hedefte" günlerin degrade dolgusu hiç görünmüyordu. Düzeldi, testte denetleniyor.

## Birleşen commit'ler (main, ilk ebeveyn)

| Commit | İçerik |
|---|---|
| 1dd2494 | is/b birleşti: İnceleme 2 madde 11 ve 12 |
| 2f9ee86 | oneri/grafik birleşti: tansiyon (Apple Sağlık düzeni), İnceleme 2 madde 9/10/13, hedef kutuları stil hatası |
| 7f9e7c6 | is/b birleşti: İnceleme 1 madde 1–6, 8 |
| e7ae326 | PARALEL.md: klasör yolları göreli |
| ffbc6fa | Koordinatör belgeleri (notlar, PARALEL, PLAN_BEDEN2, beden takvimi) |
| 904e4d9 | Kararlar 18:40: geri yükleme metni, Gün amber yazı |
| 5fb3360, d281d32, 2d89bf6, 086c38f | Bölge grafik dili 1/2 ve 2/2, çekim aracı |
| dc54aef, 4dc7d32 | Uyarı kartları ve onay görüntüleri |
| 4c0e616 | Kiloa |
| 73980ec | HATALAR 1–6 |

Çakışma yalnız iki yerde çıktı ve çözüldü: `charts.js` `hedefKutulari` (B'nin etiket dizisi + A'nın `devam` ve tarama deseni) ve `saglikEkran.js` içe aktarım satırı.

## Testler

- `node --test`: **249 / 249** geçti.
- Tanımsız ad taraması (`tools/tanimsiz.mjs`): temiz.
- Duman testi: **25 / 25** (ilk çizim 471, 523, 578 ms; CPU 4× yavaş). Aynı gün Blender çekimiyle eşzamanlı koşuda açılış 2.093 ms ölçülmüştü; işlemci boşken yeniden ölçüldü.

## Görüntüler (390×844, dolu demo, Gece ve Gün)

**Uyarı kartları** (`docs/tasarim/onay/y-<yer>-<gece|gun>.png`, 17 yer):
hizli, kisitlama, kisitlama-tekrar, haftalik-kontrol, uyku, yedek-hatirlatma, tansiyon-acil, tansiyon-doktor, yedek-guvende, yedek-eski, hesaplamalar-insulin, hiz-kilit-ilac, hiz-kilit-hizli, bobrek-protein, bobrek-protein-doktor, plan-insulin, hiz-kilit-kurulum.

**Grafikler** (`docs/tasarim/onay/grafik/g-<yer>-<gece|gun>.png`, 20 yer):
ilerleme-kilo, ilerleme-kalori, ilerleme-denge, ilerleme-olcu, ilerleme-hareket, ilerleme-cay, bugun-kilo, olcum-satirlar, olcum-bolge, olcum-modu-sonuc, adim-saatlik, adim-7gun, adim-30gun, saglik-ozet, saglik-tansiyon, saglik-nabiz, saglik-spo2, saglik-uyku, haftalik-ozet, rapor.

Hepsi bu birleşik kodla yeniden çekildi; konsol hatası 0.

## Bilinen açıklar

- **Kilo koridoru:** Demo verisi modelin beklediğinden hızlı iniyor; noktalar mor, durum "Beklenenden hızlı". Hesap doğru; hızlı kayıp uyarısı yokken durum yazısı nötr (İnceleme 1/8).
- **Kurulum hız seçimi (İnceleme 1/1, B notu):** Kural genel uygulandı; 188/120 profilinde ilaç olmadan da Dengeli ve Hızlı tek kart oldu (ikisi de %30 tavanında 2.120 kcal). Yalnız ilaç durumuna daraltmak istenirse tek satır.
- **C (PLAN_Z.md):** 1.14.0'ın parçası değil (koordinatör kararı 19:25); C HAZIR verince ayrıca alınacak.
- **Yayın öncesi geçmiş temizliği:** Yerel commit'lerden birinde (2d89bf6) `docs/PARALEL.md` kişisel klasör yolu içeriyordu; dosya düzeltildi (e7ae326). Push'tan önce yerel geçmişten de bu satır temizlenecek (yalnız gönderilmemiş commit'ler yeniden yazılır).
