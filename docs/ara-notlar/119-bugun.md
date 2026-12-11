# 119/bugun — ara notu (mola, 11 Aralık)

**Güncelleme (devam):** aşağıdaki sıradaki adımların hepsi bitti. Sonuçlar KOORDINATOR_NOTLARI.md'de, "119/bugun — ONAY
BEKLİYOR" başlığı altında. Bu not yalnız tarihçe olarak duruyor.

Dal `119/bugun` (`on/1.19` üzerinden). Push, etiket, sürüm, APK yok. Son commit'ler: 1bc0f252, 9120e37e, f1d7daf6, 160ab7fa.

## Bitenler
- **İpuçları kalktı (Bugün):**
  - Göstergedeki kcal (?), Protein (?) ('makro'), Kilo (?) ('trend').
  - Öğrenme haftası ipucu satırı (OGRENME_NOTU) ve sayaç ipucu ("Her çay, küp şeker…").
  - Sebze kutularındaki `title` ipucu.
  - Görev kartındaki ayrı "Nasıl?" düğmesi.
  - Kilo kartında "Trend 7 tartıdan sonra belirginleşir (3/7)" satırı. Yerine sağda "3/7 tartı" ve nokta göstergesi geldi (`kiloIlerleme`).
  - Uzun metinler kısaldı: tuz notu tek hap, hedef üstü notu tek hap, dönüş kartı, unutulan gün kartı.
- **Açıklamalar asistana gidiyor (`data-mebran-sor`):**
  - Göstergenin ortası: "Öğrenme haftası ne?", "Kalori nedir?", "Kaç kalorim kaldı?" ya da "Bugün çok yedim".
  - Protein başlığı: "Protein nereden alırım?". Kilo başlığı: "Kilom nasıl gidiyor?".
- **Görev anlatımı:** görevin anlatımı metne ilk dokunuşta bir kez açılır.
  - Yer: `js/program.js` `gorevSatiri`, `nasilGerekli`, `gorevTiklama`.
  - Durum `program.nasilGoruldu` alanında tutuluyor.
  - Tanıtım balonu metni güncellendi (`js/tur.js`).
- **Gösterge (`js/views/bugun.js` `yayGosterge`):**
  - 25 çentiklik kadran; dolgu `stroke-dasharray` ile çiziliyor, top `--d` ile dönüyor.
  - Rakam sayarak, yay ve halkalar akarak değişiyor (`bugunAnimasyon`). Hareket azaltmada animasyon yok.
  - viewBox kırpıldı, 360 px'te yay 272 px.
  - 360×640 Gün'de görev kartı artık tamamen menünün üstünde (alt kenar 588'den 510 px'e indi; menü 562).
- **Adım ve Su tek iskelet:** başlıkta yüzde halkası, değer, şerit (adımda son 7 günün çubukları, suda bardaklar), alt satır. Su ayarı kalem simgesi.
- **Karbonhidrat ve yağ:** ince çubuklar eklendi.
- **Öğünler:** "Dünkü …" satırı alt çizgili bağlantı yerine hap.
- **119/plan için yer:** `planBugunYeri(tarih)` görev kartının hemen ardında, plan satırından önce. Şimdilik boş döner.
- **CSS:** `css/app.css` sonunda `/* ==== 119/bugun ==== */` bloğunda. Bugün'e özgü eski `.yay.acilis` kuralları silindi.
- **Çekim aracı:** `tools/bugun119-cekim.mjs`. Çıktısı önce/sonra görüntüleri, kıvrım ve taşma denetimi.
- **ÖNCE görüntüleri:** `docs/tasarim/onay/119-bugun/` altında 24 dosya.

## Yarım kalanlar
- SONRA görüntüleri henüz `docs/tasarim/onay/119-bugun/` altında değil (deneme çekimleri yalnız geçici klasörde). Komut: `node tools/bugun119-cekim.mjs sonra --tam`. Sonra 412 ve 360 px yeni/demo dışındaki 360 px'ler silinsin.
- `KOORDINATOR_NOTLARI.md` sonuna "119/bugun — ONAY BEKLİYOR" notu henüz yazılmadı.

## Sıradaki adımlar (sırayla)
1. `timeout 600 node tools/tasma-denetimi.mjs --hizli` (mola için durduruldu, sonuç yok).
2. `node tools/kelime-butcesi.mjs` (Bugün ≤ 120).
3. `node tools/hamile-tarama.mjs`.
4. `node tools/hikaye-tasma.mjs --hizli`.
5. SONRA çekimi, ardından görüntülerin docs'a alınması ve commit.
6. KOORDINATOR_NOTLARI notu (kaldırılan ipuçları listesiyle), ardından commit.

## Bilinen sorunlar ve açık noktalar
- `tests/sira4-tarayici.test.mjs`: 6/6 geçti, ama süreç testlerden sonra kapanmadı; durduruldu. Tarayıcı kapanışıyla ilgili görünüyor, bu dalın değişikliğinden değil.
- `tests/sira4-tarayici.test.mjs` yerleşim ölçümü yalnız `.plan-satir`'ı dışarıda tutuyor. 119/plan kartı görev ile Adım/Su arasına girince o testin dışlama listesine onun sınıfı da eklenmeli.
- Görev anlatımı görüldükten sonra Bugün'den yeniden açılmıyor; Program sayfasında duruyor.

## Son test durumu
- **Kapı testleri** (sira3, tema118, dil, simge, kimlik): 32/32 geçti.
- **Bugün'e dokunan diğer testler:**
  - İlk koşu: 291 testte 5 başarısız. Hepsi bilinçli tasarım değişikliğiydi.
  - Güncellenen testler: C7 ve C9 (`denetim8-paket2b`), P1-6 ve P2-2 (`sira10`), `ipucu`. Hepsi gerekçe yorumuyla güncellendi; Öğünler beklentileri değişmedi.
  - Güncellemeden sonra yeniden koşulan dosyalar: 45/45 geçti.
- **Diğer:** mebra, kisayol, neler-yeni, saglik-gosterim, dersler, adim-*, mebra-117: 100/100 geçti.
- **Koşulmayanlar:** duman testi ve mebra-derlem.
