# Simge seti: "Dolu kutu" (Prompt R'nin parçası)

Kullanıcı (3 Aralık): "Bu simgeleri de elden geçirsin. Güzel, premium simgeler koysun. Kafa yorulmuş simgeler görmek istiyorum; yapmak için yapılmamış."
Referans (seçilen): `docs/tasarim/yeni/simgeler/simgeler-5.png` ve `svg5/` (12 SVG, kutu dahil). Seçenekler: `kutu-stilleri.png` (kullanıcı 5 numarayı seçti).

## Neden değişiyor

Şu anki simgeler ince çizgi, soluk renkli kare içinde (Lucide tarzı, her uygulamada aynı). Okunmuyor, karakteri yok.

## Stil: kullanıcının seçimi "5, koyu kutu + ışıltı"

Referans: **`simgeler-5.png`** ve `svg5/*.svg`. Kutu dahil hazır SVG'ler; Code bunları birebir kullanabilir ya da `simgeler.js`'te aynı yapıyla üretir.

Eski "renkli degrade kutu, beyaz glif" taslağı (`simgeler.png`) **geçersiz**; kullanıcı beğenmedi.

- **Kutu:**
  - 42×42 px (liste), köşe 13; büyük kullanım 84×84, köşe 26.
  - Zemin **koyu mürekkep**: Gece'de #1A2340, Gün'de #14201B. Gün temasında da kutu koyudur; beyaz kart üstünde koyu kutu şık bir zıtlık verir.
  - Kenarda 1 px beyaz %8 çizgi.
  - Sağ alt köşeden içeri konu renginde (renk1) bulanık ışık: r ≈ kutunun %30'u, `blur(6px)`, opaklık .45, kutuya kırpılmış.
- **Glif:**
  - **Konu renginde degrade dolu şekil**: renk1 → renk2, sol üstten sağ alta.
  - İç detaylar kutunun zemin rengiyle oyulur.
  - Çizgi gereken yerde degrade çizgi, 1,9 px, yuvarlak uç.
  - Glif kutuda 24–26 px, ortalanmış. 42 px'te optik ağırlığı eşitle; ince olanları (program yolu, sürgüler) gerekirse büyüt.
- **Gölge:** Kutunun altında gölge yok; derinliği ışıltı veriyor.
- **Anlam:** Her simge kendi işini anlatır. Rastgele genel simge yok:
  - Profil: kişi + hedef bayrağı
  - Hesaplamalar: hesap makinesi
  - Modlar: iki sürgü
  - Başlangıç programı: başlangıç noktasından bayrağa kesikli yol
  - Su: dalgalı damla
  - Hatırlatmalar: zil + bildirim noktası
  - Saat ve tartı: nabızlı akıllı saat
  - Görünüm: yarım ay ve gün çemberi
  - Uygulama simgesi: F6 şeridi
  - Yedek: kutuya inen ok
  - Bilgi kartları: kart + parıltı
  - Gizlilik: tikli kalkan

| Konu | Degrade (açık → koyu) |
|---|---|
| Profil ve hedefler | #FF9A76 → #F2553A |
| Hesaplamalar | #B89CFF → #7B55F0 |
| Modlar | #FFD36E → #F2A20C |
| Başlangıç programı | #A8E86A → #56B82A |
| Su | #7CC4FF → #2F7FEA |
| Hatırlatmalar | #FFB25E → #F07A12 |
| Saat ve tartı (Health Connect) | #6EEAA8 → #20A866 |
| Görünüm | #CDB0FF → #8A5CF0 |
| Uygulama simgesi | #FF9070 → #EE4E2E |
| Yedek | #5FE0D3 → #14A99A |
| Bilgi kartları | #FF8FC4 → #E8458E |
| Gizlilik | #A9BCD9 → #5D7398 |

Renkler konu renkleriyle tutarlı olacak: su her yerde mavi, adım ve saat yeşil, kalori mercan, protein mor.

## Kapsam (uygulamanın her yeri)

1. **Daha sayfası:** Bütün satırlar. Referans 12 simge hazır; eksik satırlar (Hakkında, Haftalık menü, Tarifler, Beden asistanı, Ev antrenmanı, Doktor raporu, Fotoğraflar, Oruç…) aynı dille çizilir.
2. **Kurulum kartları:**
   - "Günün nasıl geçiyor?" seçenekleri: masa başı, ayakta, hareketli iş, her gün spor.
   - "Akıllı saatin var mı?" seçenekleri.
   - Sağlık durumu çipleri.
   - Hepsi büyük boy dolu kutu.
3. **Bugün kutuları:** Adım, Su, Protein ve Kilo kutu başlıklarındaki küçük simgeler. Küçük (28 px) koyu kutu + degrade glif; Gün temasının renkli kutularında ise kutusuz beyaz glif.
4. **Hızlı ekle (+) menüsü:** Öğün, Su, Tartı, Ölçü, Hareket. Büyük dolu kutular.
5. **Boş durumlar ve kart pencere (A2) başlıkları:** Konu simgesi dolu kutu.
6. **Alt gezinme:** Burası dolu kutu değil.
   - Seçili sekmede dolu (fill) glif, seçili olmayanda 1,75 çizgi; ikisi aynı çizimin iki hâli.
   - Mevcut genel çizgi simgeler yerine bu setle aynı karakterde özel çizimler: Bugün (güneş + ev değil, yarım güneş), Öğünler (tabak + çatal), İlerleme (yükselen yol), Ölçüm (mezura).
7. **Kod yapısı:** Tek yer: `js/simgeler.js` (ad → { govde, detay, cizgi, renk1, renk2 }). Yardımcılar:
   - `simgeKutusu(ad, boy)`
   - `sekmeSimgesi(ad, secili)`
   
   Eski `ikon()` çağrıları bu yardımcılara geçer; kullanılmayan eski simgeler silinir.

## Kalite ölçütü

- **Netlik:** 42 px'te her simge 1 metreden tanınmalı, 24 px'te de bozulmamalı. 1× ve 2× görüntüyle kontrol et.
- **Optik ağırlık:** Aynı satırdaki simgelerin görsel ağırlığı eşit olmalı; hiçbiri ötekinden büyük ya da boş durmamalı. Gerekirse glif boyunu tek tek ayarla.
- **Yasaklar:** Emoji yok. Hazır kütüphaneden olduğu gibi kopya simge yok (Lucide, Material…); hepsi bu sete göre çizilir.
- **Test:** `tests/simge.test.mjs`. Uygulamada kullanılan her simge adı `simgeler.js`'te tanımlı olmalı, eski `ikon()` çizgi simgesi Daha, kurulum ve Bugün'de kalmamalı.
- **Görüntüler:** `docs/tasarim/yeni/ekran/simgeler-*`, iki tema.
