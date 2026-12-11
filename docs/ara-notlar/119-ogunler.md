# 119/ogunler — ara notu (mola, 11 Aralık)

Dal `119/ogunler` (`on/1.19` üzerinden). Yayın yok (push, etiket, sürüm, APK yapılmadı).
Commit'ler: fdf2d0dd (ÖNCE görüntüleri ve çekim aracı), 9257db31 (ana iş), b759272a (ARA: çekim aracına iki ekran).

## Bitenler
- `js/views/ogunler.js`
  - Özet: (?) düğmeleri, öğrenme haftası ipucu satırı ve "Günü tamamla" ipucu satırı kalktı; tanıtım balonu çağrısı
    (`turKontrol('ogunler')`) kalktı. Makrolar üç karo (`.oo-m`: ad, değer, çubuk).
  - Şablon önerisi (Y5a): kart içi ipucu satırı yerine öğünün "⋯" düğmesinde işaret (`data-sablon-isaret`);
    `ogunMenu(tarih, ogunId, { sablonOner })` menüde "<Öğün> menünü şablon yap"ı en üste koyar ve ipucuyu kapatır.
  - Öğün satırlarında küçük fotoğraf (`satirFoto`; yoksa kategori simgesi, `katIkonu`), "Dünkü"/şablon çiplerinde
    üst üste fotoğraflar (`cipFotolari`).
  - Mikro animasyon: `canlandirOgunler` (sayılar eski değerden sayar, özet çubukları ilerler, yeni satır `.giris`);
    hareket azaltmada kapalı; testlerin sahte kökünde atlanır.
  - "Ne yesem?" kartı fotoğraf kapaklı (`.mt-kapak`). Hazır menülerde uzun paragraf yerine hedef hapı (`.ml-hedef`).
    Menü eklenince bildirimde Geri al. Menü detayında bölüm başlığı iki yana (`.md-bolum`).
- `js/yemekSec.js` (öğün kaydetme işlevlerinin adları ve imzaları değişmedi: `porsiyonAc`, `kayitSil`,
  `hizliKaloriKaydet`, `yemekEkleAc`, `sablonuEkle`, `menuyuEkle`)
  - Yeni dışa aktarılanlar: `gorselYukle`, `katIkonu`, `YOGUNLUK_AD`, `besinKucuk`, `varsayilanEkle`.
  - Arama satırı (`besinSatir(b, { ekle })`): fotoğraf (yemekGorsel.js tembel yüklenir, ilk yükleme listesi değişmedi),
    yoğunluk noktası fotoğrafın köşesinde, sağda "+" ile varsayılan porsiyonu tek dokunuşla ekleme (bildirimde Geri al),
    altta "N kalem eklendi, N kcal" ve Bitti (`.ye-sepet`).
  - Yoğunluk açıklama satırı ve "?" kalktı; "Tek satırda yaz" tek satır; bulunamayınca "Kendin ekle" düğmesi.
  - Porsiyon: üstte fotoğraf ve canlı kalori (sayarak değişir), makro karoları, "Hafif/Orta/Yoğun" adı, düğme
    "Ekle, N kcal". Hızlı kalori açıklama paragrafı kalktı, kendi yemeğin paragrafı kısaldı.
- `css/app.css` sonunda `/* ==== 119/ogunler ==== */` bloğu.
- Testler gerekçeyle güncellendi: `tests/sira10.test.mjs` (P1-6: öğrenme notu yalnız Bugün'de; P2-2: Öğünler'de
  (?) yok), `tests/denetim8-paket2b.test.mjs` (C9, C18), `tests/y5.test.mjs` (şablon önerisi işareti).
- Uçtan uca akış denendi (tarayıcıda, demo): arama, +, sepet, Geri al, porsiyonla ekleme, düzenleme, silme ve geri al,
  hazır menü ekleme ve geri al, boş arama ve "Kendin ekle" (ad taşınıyor). Konsol hatası 0.

## Yarım kalanlar
- SONRA görüntüleri: `node tools/ogunler119-cekim.mjs sonra` (412, iki tema) ve `sonra ogunler ekle --genislik 360`
  alınmadı; yalnız Gece taslak çekimi var (ogunler, ekle-ara, porsiyon, ogunler-alt).
- `docs/KOORDINATOR_NOTLARI.md` sonuna "119/ogunler — ONAY BEKLİYOR" notu yazılmadı.

## Sıradaki adımlar
1. SONRA görüntülerini al (412 iki tema, 360 iki tema: ogunler, ekle); Gün temasını ve 360 px'te makro karolarını
   ("Karbonhidrat" sığıyor mu), porsiyon üst kısmını, Ne yesem kapağını gözle denetle.
2. Kapılar: `grep -l ogunler tests/*.mjs` listesi + dil, simge, kimlik, sira3 (tek tek, `timeout 900`);
   `node tools/tasma-denetimi.mjs --hizli`, `node tools/kelime-butcesi.mjs` (Öğünler demo ≤ 200), `node tools/hamile-tarama.mjs`.
3. KOORDINATOR_NOTLARI'na ONAY BEKLİYOR notu, commit.

## Bilinen sorunlar / açık noktalar
- Fotoğraflı yemeklere listeden dokununca `besinAyrinti.js` ayrıntı sayfası açılır (değiştirilmedi); yeni porsiyon
  ekranı bu sayfadaki "Gramla ya da elle ölçerek ekle"den, öğün satırını düzenlerken ve fotoğrafsız yemeklerde görünür.
  Hızlı ekleme için "+" bu sayfayı atlar.
- Demo profilinde tarayıcıda şablon işareti görünmedi (ipucu durumu kapalı olabilir); testte (ipucu sıfırlanınca) çıkıyor.
- `tur.js` içindeki `TURLAR.ogunler` artık çağrılmıyor (ortak dosya, dokunulmadı).
- Haftalık menü ve Hafif tarifler (`haftalikEkran.js`) Planım ekibiyle ortak olabileceği için dokunulmadı.

## Son test durumu
- 19 dosya (denetim8-paket2b, ipucu, y5, y6, sira0, sira3, sira10, dil, simge, kimlik, tema118, denetim8, dersler,
  halk-agzi, kebap-arama, kisayol, neler-yeni, sira6, sira9): 243 geçti, 0 başarısız (sira10 düzeltmesinden sonra
  sira10 20/20). Koşulmayanlar: hesap, mebra-*, sira2-tarayici; tasma, kelime bütçesi, hamile taraması.
