# Koç ve sağlık kartları: tek bileşen, dört seviye (Y1–Y3 arayüzü)

Kullanıcı (3 Aralık): "Bu ve buna benzer yeni oluşturduğun hepsini en son kontrol et, daha güzel tasarım hazırla. Senin elinden geçmeyen tasarımı canlıya hazırlatmayalım."
Referans: `docs/tasarim/onay/uyari-kartlari.png` ve `uyari-kartlari.html` (Gece ve Gün). Bu tasarım koordinatör onaylıdır. Birebir uygula, sonra iki temada görüntü al ve `docs/tasarim/onay/` altına koy.

## Neden değişiyor

Y2'deki "Beklenenden hızlı veriyorsun" kartında şu sorunlar var:
- Kırmızı başlık, kırmızı çerçeve, pembe zemin: korkutucu ve ucuz duruyor.
- Bilgi yalnız düz yazı; sayı görsel değil.
- "Hızı geri al" sahipsiz bir bağlantı gibi duruyor.

Aynı dil haftalık kontrol, ilaç ve tansiyon uyarılarında da tutarsız.

## Bileşen: `kocKarti({ seviye, simge, ust, baslik, metin, gorsel, yaptik, eylemler, not, kapatilabilir })`

Tek yer: `js/kocKarti.js`. Eski uyarı ve `oneri uyari` kartlarının hepsi buna geçer.

### Anatomi

1. **Baş:**
   - Solda simge kutusu (Dolu kutu seti, 40 px; ışıltı rengi seviyeye göre).
   - Sağında iki satır: üstte küçük seviye etiketi (12 px, 600), altta başlık (17 px, 650, **normal metin rengi**, kırmızı değil).
   - Sağ üstte silik × düğmesi (yalnızca kapatılabilirse).
2. **Metin:** 15 px, en çok 2 cümle. Anahtar sayılar kalın ve birimli ("1,8 kg", "%1,6").
3. **Görsel (isteğe bağlı):** Bilgiyi bir bakışta gösteren küçük çizim.
   - *Aralık şeridi:* gri zemin, yeşil güvenli bant, kullanıcının noktası seviye renginde parlak; altında ölçek ve "sen %1,6".
   - *Gün noktaları:* 7 gün; dolu = kayıt var, kesikli = yok.
4. **Yaptık kutusu (isteğe bağlı):** Uygulama otomatik bir şey değiştirdiyse yeşilimsi kutu.
   - İçinde ✓, kalın başlık ("Hızını Dengeli'ye aldık"), soluk ayrıntı ("Günlük hedefin 2.120 → 2.240 kcal").
   - Sağda "Geri al" metin düğmesi.
5. **Eylemler:** En fazla 2 düğme, yan yana, 44 px.
   - Sağdaki birincil: Gece'de beyaz, Gün'de koyu.
   - Soldaki ikincil: çerçeveli.
   - "Neden önemli?" / "Nasıl hesaplanıyor?" kart pencereyi açar.
6. **Not (isteğe bağlı):** 12 px soluk, tek cümle; "tanı değil" gibi yasal ve güvenlik notları burada.

### Seviyeler

| Seviye | Etiket örneği | Etiket rengi | Simge ışıltısı | Kart zemini ve çerçevesi |
|---|---|---|---|---|
| `bilgi` | Haftalık kontrol | #7FA3FF | mavi | normal cam/beyaz kart |
| `dikkat` | Koçundan | #F4A63B | amber | normal kart |
| `saglik` | Sağlık notu | #FF8E7A | mercan | normal kart, kompakt (görsel yok) |
| `acil` | Hemen dikkat | #FF6B6B | kırmızı | **yalnız burada** kırmızı çerçeve (%45) + üstten hafif kırmızı geçiş; birincil düğme kırmızı (#E5484D) |

Kırmızı yalnızca `acil` seviyesinde kullanılır: kısıtlama tabanının çok altı tekrarlıyorsa ve tansiyon ≥ 180/110. Hızlı kayıp ve ilk aşırı kısıtlama `dikkat`; ilaç ve böbrek `saglik`.

## Uygulanacak yerler (Y1–Y3'te eklenenler)

- **Hızlı kayıp (Y2):** `dikkat`; aralık şeridi; yaptık kutusu (hız düşürüldü, Geri al); eylemler "Neden önemli?" ve "Anladım". Not: kas kaybı ve safra kesesi, tanı değil.
- **Aşırı kısıtlama (Y2):**
  - İlk kez: `dikkat`. Başlık "Bu hafta çok az yedin". Gün noktaları tabanın altındaki günleri gösterir. Eylem: "Neden önemli?".
  - Tekrarlanırsa: `acil` değil `saglik`. Metin: "Bir sağlık profesyoneliyle konuşmanı isteriz"; aile hekimi önerisi.
- **İnsülin / şeker ilacı (Y2):** `saglik` kompakt. Plan özetinde ve Hesaplamalar'da kalıcı (kapatılamaz).
- **Böbrek (Y2):**
  - Profil > Protein hedefi satırı: simge + "Böbrek için 0,8 g/kg, hedef kiloya göre" + büyük "76 g".
  - Altında iki seçenekli bölmeli seçici: "Denge önerisi / Doktorumun önerisi". İkincisi seçilince sayı cetvelle girilir.
  - Serbest metin kutusu kalkar.
- **Hız seçimi kilitliyse:** Kilitli seçenekte kilit simgesi ve tek satır neden ("İlacın nedeniyle kapalı" / "Hızlı kayıp uyarısı nedeniyle 4 hafta kapalı"). Soluk gri bırakıp açıklamasız geçme.
- **Tansiyon (mevcut):** `acil` kartı. Eylemler: "Yeniden ölç" ve "112'yi ara" (`tel:112`).
- **Haftalık kontrol donduğunda (Y3):** `bilgi`; gün noktaları; "Nasıl hesaplanıyor?".
- **Yedek (Y1):**
  - Daha > Yedekle satırında "Otomatik yedek: bugün 09:12, Belgeler/Denge" ve sağda yeşil "✓ Güvende".
  - 14 günden eskiyse amber "Yedek eski" yazar ve satır tek dokunuşla yedekler.
  - Geri yükleme bildirimi alt kenarda kısa bir bilgi şeridi (toast): "Verilerin yedekten geri getirildi".

## Kabul

- **Test:** `tests/koc-karti.test.mjs`.
  - Dört seviye doğru sınıf ve renkle çizilir.
  - `acil` dışında hiçbir kartta kırmızı çerçeve, kırmızı başlık ya da kırmızı zemin yoktur.
  - Başlıklar en fazla 2 satır.
  - Eski uyarı sınıfı kod tabanında kalmaz.
- **Görüntüler:** Her uygulanan yerin iki temada görüntüsü `docs/tasarim/onay/` altında, adı `y-<yer>-<tema>.png`.
- **Yayın kuralı:** Koordinatör görüntüleri onaylamadan yayın yok (CLAUDE.md, "Tasarım onayı").
