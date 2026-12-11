# 119/olcum — ara notu (mola, 11 Aralık)

Dal `119/olcum` (`on/1.19`'dan). Yayın yok: push, etiket, sürüm, APK yapılmadı.

## Bitenler

- `js/views/vucut.js`
  - Kart başı: geri sayım halkası (`.olc-sayac`, 14 günlük döngü). Toplam incelme sayısı birimli.
  - Mankende seçili bölge paneli: yeni `bolgeDetayi(id)`. Panelde değer, "son ölçüden" ve "başlangıçtan" hapları, eğilim çizgisi ve Ölç düğmesi var. Hiç ölçü yokken panel çizilmez.
  - Ölçülerim satırları: renkli eğilim ve değişim; özette "N/11 ölçü" ve doluluk çubuğu. Ara noktalı tarih kalktı.
  - Kompozisyon kartı: başlıktaki (?) yerine asistan küresi var (`sorDugmesi('Bel boy oranı nasıl hesaplanır?')`). Vücut yağı satırının kendisi `data-yag-ayrinti` ile ayrıntıyı açıyor. Ölçeğe 0,6 çentiği eklendi; işaret kayarak geliyor.
  - Kuvvet kartının (?) düğmesi kalktı.
  - Giyim kartı (`giyimKartiAc`) sadeleşti: son ölçü şeridi, küçük "Nasıl ölçülür?" hapı ve canlı fark hapı. Açıklama satırları kalktı.
- `js/manken.js`
  - `mankenKur` yeni bir seçenek alıyor: `onSec`. Başka bir bölgeye ilk dokunuş o bölgeyi seçiyor. Seçili bölgeye ya da ölçüsü olmayan bölgeye dokunmak ölçümü açıyor (duman testindeki bel tıklaması aynı çalışıyor).
  - "Çevirmek için sürükle" yazısı yerine yazısız döndürme işareti var. İlk çizimde halkalar çizilerek beliriyor (`.m3-ilk`).
- `js/olcumModu.js`, ölç aşaması:
  - "Nasıl ölçülür?" başlıkta kitap simgesi oldu; `data-om-nasil` korundu.
  - ±0,5 cm adımlayıcı eklendi (`data-om-adimla`, `cetvelKur` ile).
  - "geçen seferden" canlı fark hapı eklendi; 8 cm'den büyük farkta çerçeveli.
  - Sonuç ekranında onay ve sayı animasyonla beliriyor.
- `js/fotoEkran.js`:
  - (?) düğmesi kalktı. Başlıkta "Yalnız bu telefonda" yazıyor.
  - Boşken açıklama satırı yerine üç silüetli çerçeve var; dokununca o açıdan çekim açılıyor (`data-foto-aci`).
  - Kameradaki "İpucu:" satırı yerine asistana soru hapı var.
- CSS: `css/app.css` sonunda `/* ==== 119/olcum ==== */`. Kırmızı yok; hareket azaltmada animasyon kapalı.
- Testler: `tests/denetim8-tarayici.test.mjs` C23 ve C24 gerekçeli güncellendi (özet "2/11 ölçü", başlıkta (?) yok, asistan küresi var).
- Çekim aracı: `tools/olcum119-cekim.mjs` (`--kok` ile ÖNCE eski ağaçtan çekilebilir).
- Görüntüler (`docs/tasarim/onay/119-olcum/`):
  - ÖNCE ve SONRA, 412 px, iki tema; 36+ görüntü.
  - 360 px ÖNCE: `olculer`, `giris` (demo).

## Yarım kalanlar

- `liste` sahnesinin ÖNCE görüntüsü eksik. Yanlış ağaçtan çekilenler silindi. Eski ağaç hazır: `scratchpad/once` (`git archive on/1.19`). Komut:
  `node tools/olcum119-cekim.mjs once liste --kok <scratchpad>/once`
- 360 px SONRA görüntüleri çekilmedi (`--genislik 360 --profil demo`, `olculer` ve `giris`).
- `KOORDINATOR_NOTLARI.md` sonuna "119/olcum — ONAY BEKLİYOR" notu henüz yazılmadı.

## Sıradaki adımlar (devamda tamamlandı: görüntüler, kapılar, koordinatör notu)

1. ÖNCE `liste` ve 360 px SONRA görüntülerini çek.
2. Kapıları tek tek, `timeout` ile çalıştır:
   - `node tools/kelime-butcesi.mjs --sekme vucut`
   - `node tools/tasma-denetimi.mjs --hizli`
   - `node tools/hamile-tarama.mjs`
3. Gerekirse kelime ya da taşma düzeltmesi yap.
4. D2 (kurulum) testini tek başına yeniden koş.
5. KOORDINATOR_NOTLARI notunu yaz, commit et, rapor ver.

## Bilinen sorunlar ve açık noktalar

- Yeni profilde tek ölçülü bölgenin panelinde değişim hapı yok; yalnız değer görünüyor.
- Kart başında ve panelde iki "Ölç" düğmesi var: biri ölçü günü, öbürü yalnız o bölge. Koordinatör kararı gerekebilir.
- Beden (Bedenim) kartı ve Sağlık kartı içeriğine dokunulmadı; yalnız kuvvet (?) kalktı.

## Son test durumu

İlk commit sonrasında koşulan setler:
- İlgili testler (`grep -l "vucut|olcu|beden|tansiyon"`), dil, simge ve kimlik: 740 test, 739 geçti.
- Tek başarısız D2: kurulum ekranı, `focus` null hatası. Bu dalın dokunmadığı kurulum kodunda; yük altında takılmış olabilir, tek başına yeniden koşulacak.
- Kelime bütçesi, taşma ve hamile taramaları henüz koşulmadı.
