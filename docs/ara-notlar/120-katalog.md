# 1.20 teslim notu: katalog penceresi (dal `claude/katalog-ogun`)

**Dal ve son commit:** `claude/katalog-ogun`. Son commit bu notu ekleyen commit; push yok.

## Biten işler (main 1cf80fe1'den bu yana)

### Katalog ve öğün seçimi
- 3.549 markalı ürün tembel yüklenir (js/paketli.js).
- Öğün seçimi ayrıntı sayfasında yapışkan.
- Mebran ürün tanıma 3618/3618.
  Mebran dosyaları `120/mebran` dalına ayrıldı; birleşimi koordinatör yapacak.

### Kategori gezinmesi (js/katalogAgac.js, js/katalogEkran.js)
- 12 kutucuklu ızgara, alt raflar, sıralama ve marka.
- "…'a uygun, N kcal kaldı" önerileri ve hazır listeler.

### Ürün içerik bölümü (js/urunIcerik.js)
- Trafik ışıkları (FSA) ve koç notu (DSÖ şeker ve tuz).
- NOVA ve Nutri-Score.
- 100 g / porsiyon / paket tablosu.
- İçindekiler (alerjenler kalın), katkı çipleri ve sözlük açıklaması.

### "Yemek ekle" üst bölümü yenilendi (kullanıcı isteği)
- Arama ve barkod tek hapta:
  - ince büyüteç
  - "Yemek ya da ürün ara"
  - odak halkası
  - temizle (×)
  - köşe çerçeveli barkod simgesi ve "Barkod" yazısı
- Kesik sayı satırı giderildi.
- Aralıklar 8 pt ızgarasında; kartlarda ad iki satır.

### Barkod tara sayfası
- Vizör, köşe çerçevesi, tarama ışığı (hareket azaltmada durur), ipucu.
- Önce telefondaki katalogda aranır.
- Bulunamazsa "Elle ara" ve "Değerleri gir".

### Bağlayıcı, görsel partisine uyarlandı (b97ecdcc)
- Görsel yolu manifestin `gorsel` alanından okunur.
- `grup`, satırda `gr` olur ve rafı belirler.
- temel-gida ve hazir-yemek eşlemeleri eklendi.
- İçerik alanları: içindekiler 966, alerjen 712, katkı 514, NOVA 666, Nutri-Score 1.256.
- Katkı sözlüğünde 137 kayıt; EFSA yılı ve günlük kabul edilebilir alım var.

### Onay görüntüleri (ONAY BEKLİYOR, KOORDINATOR_NOTLARI)
- Hepsi `docs/tasarim/onay/` altında:
  - `ust-once-*`, `ust-sonra-*`
  - `kategori-*`
  - `icerik-*`
  - `katalog-*`
- 412 ve 360 px, iki tema.
- binme-tarama ve sayfa içi taşma denetimi temiz; konsol hatası yok.

### 18 Aralık gecesi eklenenler
- **Kategori ızgarası 16 kutucuk (4×4).**
  - Yeni kutucuklar: Peynir ve salam, Hazır yemek, Dondurulmuş, Tahıl ve bakliyat.
  - "Temel gıda" kutucuğu "Sos, konserve" oldu.
  - Raf manifestin `grup` alanından gelir; bilinmeyen grup Diğer'e düşer.
  - 5.098 kaydın hepsi geçerli bir rafta (test).
- **Çizilmiş ambalaj kartı** (`js/ambalaj.js`, tembel).
  - Görseli olmayan markalı üründe 12 ambalaj şeklinden biri çizilir.
  - Renk marka adından kararlı bir palet tonu.
  - Görsel inmezse de bu kart gösterilir.
- **Kategori ekranı akıcılığı:**
  - alt çip yerinde seçilir ve ortaya kayar
  - liste yumuşak girer
  - görseller liste yeniden çizilmeden yerinde yüklenir
  - dokunma geri bildirimi
  - ekran dışı kartların çizimi ertelenir
- **Görsel partileri bağlandı:** 6ef0f0d8, 5955b41d ve d12df3fe (sonuncusu ekmek, peynir, şarküteri ve tahıl rafları).
  - Toplam 5.090 markalı ürün, 1.813'ü fotoğraflı.
  - Arama ve katalogda 6.045 kayıt var; hepsi bir rafta.
- **İçerik verisi:** Alanlar tembel `js/urunDetay.js`'te (`DETAY[id]`); `js/paketli.js`'te yalnız üst grup (`gr`).
  - Tatlandırıcı adları (`tl`) eklendi.
  - Grup alanı olmayan eski kayıtta grup kategoriden doldurulur.
  - **Mebran birleşimde içerik için `DETAY`'dan okumalı.**
- **Boş görsel kutusu yok:** Görsel yüklenene kadar ambalaj kartı gösterilir; beyaz zemin yalnız görsel yüklenince gelir.

## Yetişmeyen işler
- **d12df3fe'den sonraki görsel partileri bağlanmadı (koordinatör DUR dedi).** Aynı adımlarla bağlanabilir.
  - Adımlar: `side-session-notes/.../katalog-ogun-yeniden-uretim.md`.
  - Sıra: birleşim → `git show 12d5ca45:js/paketli.js > js/paketli.js` → `node tools/paketli-uret.mjs` → testler.
  - Dosyalar: js/paketli.js, js/urunDetay.js, js/katkiSozlugu.js.
- Öğün başına kcal'in seçicide ikinci satır olarak gösterilmesi isteğe bağlıydı; yapılmadı.

## Bilinen sorunlar
- Duman K8 kelime bütçesi: yolculuk-15 profilinde Bugün 122 > 120 kelime. main'de de aynı, bu dalın işi değil.
- Mebran testlerinin "Migros Bardak Ayran" ile ilgili 5 kırmızısı Mebran dalında.
  - Yama: `side-session-notes/.../katalog-ogun-mebraUrun-bardak.patch` (DOLGU'ya bardak, fincan, kupa, kase, dilim, hafta).
  - Birleşimde koordinatör uygulayacak.
- Katkı sözlüğünde 39 katkının adı İngilizce (OFF'ta Türkçe adı yok; ör. "Modified Starch").

## Test sonuçları (17 Aralık 23:25)
- Birim:
  - simge, dil, hesap, sw, katalog, kategori, ürün içerik, paketli-uret: 105/105 ve sonraki koşuda 19/19.
- Tarayıcı:
  - kategori-tarayici ve ogun-secimi-tarayici: 6/6.
- Duman: 27/28; yalnız K8, önceden var.
- Taşma `--hizli`: taşma yok (74 yer).
- Çekim araçları (binme ve taşma, konsol temiz):
  - `tools/ust-cekim.mjs`
  - `tools/kategori-cekim.mjs`
  - `tools/icerik-cekim.mjs`

## Son durum (DUR, 18 Aralık)
- Son kararlı commit bu notu taşıyan commit; ondan önceki iş commit'i 5e355853 (d12df3fe partisi).
- Odak testleri son koşuda geçti:
  - kategori, paketli-uret, ambalaj, ürün içerik, katalog: 27/27 ve 10/10
  - kategori-tarayici: 3/3
- Tam duman testi en son 23:00 civarında: 27/28, tek kırmızı main'de de olan K8.
- Bilinen sorun: Dondurulmuş rafında 16 ürün var (test alt sınırı 10).

## Son durum (ikinci DUR, 18 Aralık 12:15)
DUR geldiğinde menüler ve süzgeçler işi bitmiş, commit'lenmişti; yarım iş yok. Yeni iş başlatılmadı.

### Bu turun commit'leri (eskiden yeniye, hepsi ONAY BEKLİYOR, push yok)
- 39d21cee: kategoriler ve kapak görselleri baştan (16 kapak).
- c7df1834: Yemekler | Market ürünleri sekmeleri.
- 7753d41a: vitrin kapakları yenilendi.
- cd226bed: ürün görselleri 320 px ve zeminsiz.
- fb9bebae: su ve maden suyu görselleri elle seçildi.
- 27cb441a: bütün içecek rafları elle denetlendi.
  - 75 görsel değişti.
  - 73 ürün ambalaj kartına döndü.
  - Elle seçim toplam 195 kayıt (`tools/veri/gorsel-secim.json`).
- 71c11b37: hazır menüler ve süzgeçler.
  - Ayrıntı KOORDINATOR_NOTLARI'nda "1.20.1: Hazır menüler ve süzgeçler".

### Testler (71c11b37)
- Birim: 1140/1141. Düşen `tatli-meyve` testi HEAD'de de düşüyor (starbucks-tahilli-peynirli-pogaca kafe yerine ekmek rafında).
- Tarayıcı: kategori-tarayici 3/3.
- Duman testi bu turda koşulmadı; akşam ilk iş bu.

### Akşama kalanlar
- Duman testini tek başına koş: makine boşken; yük altında zamanlamaya duyarlı.
- Starbucks poğaçasının rafını düzelt (tatli-meyve testi).
- APK boyutunu ölç: 320 px görsellerle tahmin 100-110 MB.
- Market yeniden üretimi her zaman 12d5ca45 tabanından:
  `git show 12d5ca45:js/paketli.js > js/paketli.js && node tools/paketli-uret.mjs`
