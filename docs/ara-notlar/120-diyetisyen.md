# 1.20.0 teslim notu: diyetisyen penceresi

Dal `claude/diyetisyen-denetim-52358d` (worktree `diyetisyen-denetim-52358d`). Push, etiket ve APK yok. Arayüz değişikliklerinin hepsi ONAY BEKLİYOR.

## Son commit

Son kod commit'i `c3286633` (tabak, üçüncü sürüm). Bu not ondan sonra ayrı bir commit'te. Çalışma ağacı temiz.

## Biten işler

1. **"Tabağın dengesi" kartı, üçüncü sürüm (c3286633; ikinci sürüm 0eda05f5).**
   - Kullanıcı ikinci sürümün fotoğrafını (Pexels 8051852) reddetti. Ölçütlere uyan lisanslı fotoğraf bulunamadı; yerine kendi çizimimiz geldi: bölmeli beyaz tabak, yarısı salata, çeyreği ızgara tavuk, çeyreği bulgur. Yemekler ayrık; çatal-bıçak ve sos yok.
   - `img/tabak-modeli.webp` 25 KB, tembel yükleniyor. Betik `tools/tabak-cizim.py` (adaylar a, b, c).
   - Bölme duvarları halka boşluklarıyla hizalı. Eksik yemek kendi kenarından yumuşak maskeyle soluklaşıyor; maske çokgenleri çizimden.
   - Halka, zemin gölgesi ve başlıktan Mebran'a sor aynı kaldı.
   - Adaylar `docs/tasarim/onay/diyetisyen/tabak-adaylar.jpg`.
   - Görüntüler: `docs/tasarim/onay/diyetisyen/tabak-<eksik|dengeli|bos>-<412|360>-<gece|gun>.jpg`.
2. **Detay cilası (b0b1a032, 8b01cda1).**
   - Ölçüm aracı `tools/detay-tarama.mjs`. Önce → sonra: kontrast 13 → 0, kesik metin 4 → 0, dokunma hedefi 67 → 44.
   - Tablo `docs/DIYETISYEN_DENETIMI.md` "Detay cilası" bölümünde; görüntüler `docs/tasarim/onay/diyetisyen/cila/`.
3. **Metin standardı (71ee3e20, c43ae1c5, 947f2984).**
   - Kart başına tek kısa koç cümlesi; tekrar eden alt yazılar kalktı.
   - En yüksek kelime sayısı, önce → sonra: Kilo 117 → 92, Beslenme 188 → 144, Daha 217 → 175, Öğünler 201 → 179, Özet 100 → 88, İlerleme-Vücut 130 → 115, Ölçüm 91 → 86, Bugün 119 → 116.
   - Yeni sınırlar `tools/kelime-butcesi.mjs` `BUTCE` içinde, `tests/sira13.test.mjs`'te sabit.
   - Tablo `docs/DIYETISYEN_DENETIMI.md` "Metin standardı" bölümünde; görüntüler `docs/tasarim/onay/diyetisyen/metin/` (`node tools/metin-cekim.mjs <once|sonra>`).

## Yetişmeyen işler

- **Bugün, Öğünler, Özet, İlerleme-Vücut ve Ölçüm'de %25 azalma.** Kalan yazı testle sabit koordinatör kararlarında: C10 görev üst satırı, C15 "Kahvaltıya ekle", C25 bel hedefi cümlesi, C31 öğrenme cümlesi, P0-4 "(N gün kayıt)", Ö-07 ölçü rozetinde 4 bölge, "Ölçü günü N gün sonra", "kcal hareket".
  - Sıradaki adım: koordinatör bu kararlardan hangilerinin kısalacağını seçer; ardından ilgili testler ve `BUTCE` birlikte güncellenir.
  - Dosyalar: `js/views/bugun.js`, `js/program.js` (`gorevUstSatiri`), `js/views/ogunler.js`, `js/views/vucut.js`, `js/ilerlemeSekme.js`.
- **Mebran turu giriş noktası** (`kiloa:mebranTur`) eklenmedi; isteğe bağlıydı. Başlık yanında küçük bir "Tur" düğmesi tek satırlık iş.
- **Kalan dokunma hedefleri** (44 bulgu) yan yana dizili ya da gerekçesiyle bırakıldı; liste "Detay cilası" bölümünde.

## Bilinen sorunlar

- "kutlama" testi önceden de başarısızdı; bu dala özgü değil.
- `kelime-butcesi` aracı yük altında arada bir ekranı yüklenmeden ölçüyor ("1" ya da "4" kelime). Tekrar ölçünce düzeliyor.
- Liste başlığı artık iki satıra kadar kırılıyor (`.liste-ogesi .esnek b`). Bu, katalog oturumunun yemek ekleme listelerini de etkiler.

## Test sonuçları

18 Aralık, 01:40–02:30 arasında koşuldu:
- `node --test`, tarayıcı testleri hariç: 1050 testten 1049'u geçti. Kalan tek hata "kutlama"; önceden de vardı.
- Tarayıcı testleri tek tek koşuldu:
  - `denetim8-tarayici` 17/17 geçti. Başka işlerle aynı anda koşunca tarayıcı kurulumu zaman aşımına uğrayıp 17'sinin birden düştüğü bir koşu oldu; tek başına temiz.
  - `sira2-tarayici` 7/7 ve `sira4-tarayici` 6/6 geçti.
- `tasma-denetimi --hizli`: taşma yok (74 yer).
- `binme-tarama`: sorun yok.
- `kelime-butcesi`, yeni sınırlarla, 360 ve 390 px, saat 08/13/20, dört profil: "Bütçe tamam".
- `detay-tarama`, değişen sekiz ekran, iki tema, 360 ve 412 px:
  - kontrast, kesik metin, binme ve taşma 0
  - dokunma hedefi bulgularının hepsi önceden bilinen ve gerekçesiyle bırakılanlar
