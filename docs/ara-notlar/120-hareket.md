# 120/hareket — ara teslim notu

Dal: `120/hareket` (main = v1.19.0'dan). Yayın yok (push, etiket, APK yok). Arayüz yenilikleri ONAY BEKLİYOR.

## Biten işler
1. **Kare kare top denetimi** (`tools/top-denetimi.mjs`, bölümler `kare` ve `tur`, toplam 216 denetim): rAF'tan sonra
   (ileti kanalıyla, çizilen hâl) her karede topun konumu ve ölçeği, küresinin kutusu, opaklık zinciri, görünürlüğü,
   katman sırası, sohbet perdesinin dairesi, tur ışığı ve balonu ölçülür. Aranan: kayıp (saydam, gizli, ekran dışı;
   kaydırmadaki bilinçli sönükleşme hariç), sıçrama (±3 karelik pencere hızının 3 katı ve > 40 px; CPU ×4'te > 120 px;
   uzun karede bileşik animasyon akarken ölçülmez, ama duran topun uçuşu uzun karede başlarsa sorun), ölçek sıçraması,
   durduktan sonra titreme, top katmanın altında, perde dairesi topun dışında. Kombinasyonlar: hareket normal ve
   azaltılmış × 412 / 360 px × gece / gün × CPU ×1 / ×4 (`--hizli`: iki kombinasyon).
2. **Bulunan ve düzeltilen kusurlar**
   - Sohbet kapanışında perde köşede küçülürken top başlıktan uçuyordu: ekranda topun yanında ikinci bir daire
     (7 kare, 135 px). Şeritten / gezinirken açılışta daire köşede, top başka yerde (424 px). → Perde her karede topun
     merkezinde (`js/hareket.js` `perdeSur`), kapanışta topun içinde biter.
   - Geçmişi olan sohbet açılırken uçuşun ilk karesi 320 px sıçrıyordu (ilk boyama uçuşun içinde). → Panel 1 px'lik
     daireyle önce boyanır, uçuş sonra başlar; arka planda kare gelmezse 120 ms'de devam (açılış takılmaz).
   - Top köşeden her kalkışta (gezinti, bırakış, sohbet) `#icerik` alt boşluğu değişip bütün sayfa yeniden
     yerleşiyordu. → Boşluk topun o ekranda olmasına bağlı (`body.mb-top-var`).
   - Alt sayfa sürüklenirken 320 ms geçiş açık kalıyor, sayfa parmağın gerisinden geliyordu; bırakınca önce yerine
     sıçrıyordu. → Parmağı birebir izler, yaylı döner, fırlatınca bulunduğu yerden kapanır, yukarı çekiş lastikli.
   - Rehberli turda (yeni) 360 px'te balon genişliği verilmeden ölçüldüğü için Ölçüm 2. adımda balon alttan taşıyordu.
     → Son genişlikle ölçülür, her koşulda ekranda.
3. **Yeni animasyonlar** (150–350 ms, yay eğrisi; hareket azaltılmışsa anında): sekme geçişinde kayma ve 3 px
   bulanıktan netleşme (filtre yalnız geçişte); grafik noktaları çizgiyle soldan sağa sırayla küçükten belirir;
   düşünme halkası nefes alır; cevapta sevinç sıçraması; eklenen yemek satırı yayla yerine oturur (toplamlar aynı
   anda, 119'dan); alt sayfa sürüklemesi. Kalori yayı / halkaların dolarak çizilmesi ve sayıların sayması 119'da vardı.
4. **Rehberli tur** (`js/mebraTur.js`, `js/mebraTurAdim.js`, tembel, SW listesinde): `kiloa:mebranTur` olayı; Bugün 6,
   Öğünler 4, İlerleme 6 (iç sekmeler), Ölçüm 4 adım. Hedef bulunamazsa atlanır (noktası gizlenir). Durum `rehber`;
   bekçi tur katmanı 8 sn'de gelmezse topu köşeye alır. Esc, Tab döngüsü, ok tuşları, odak balonda, `aria-live`.
5. **Görüntüler:** `docs/tasarim/onay/120-hareket/` — `once-*` ve `sonra-*` 6 karelik şeritler (gece / gün):
   sohbet açılış ve kapanış, sekme geçişi, alt sayfa, grafik çizimi; `sonra-rehberli-tur-*`.
   Araç: `node tools/hareket-serit.mjs [--kok <önce>] --etiket once|sonra`.

## Akıcılık ölçümü (önce = v1.19.0, sonra = bu dal)
`node tools/akicilik-olcum.mjs [--kok <önce kopyası>]`: başsız Chrome, 412×915, CPU ×4, 3 tekrarın ortancası. Uzun
görev = > 50 ms. Başsız Chrome'da kare üretimi düzensiz, tekrarlar arası oynama ±%30: küçük farklar gürültü.

| Sahne | Uzun görev önce (adet / toplam / en uzun ms) | sonra | Düşen kare önce | sonra | CLS önce | sonra |
|---|---|---|---|---|---|---|
| sekme: Bugün → Öğünler | 2 / 404 / 343 | 3 / 439 / 249 | %12 | %8 | 0.0382 | 0.0382 |
| sekme: Öğünler → İlerleme | 3 / 464 / 360 | 3 / 563 / 272 | %9 | %20 | 0.0195 | 0.0195 |
| sekme: İlerleme → Ölçüm | 6 / 612 / 297 | 4 / 985 / 489 | %48 | %69 | 0 | 0 |
| sekme: Ölçüm → Bugün | 2 / 256 / 171 | 4 / 535 / 379 | %12 | %10 | 0.0586 | 0.0586 |
| İlerleme: Kilo sekmesi (grafik çizimi) | 3 / 433 / 318 | 4 / 548 / 413 | %17 | %27 | 0 | 0 |
| alt sayfa açılış | 1 / 88 / 88 | 0 / 0 / 0 | %4 | %5 | 0 | 0 |
| alt sayfa kapanış | 1 / 108 / 108 | 1 / 60 / 60 | %1 | %6 | 0 | 0 |
| kart açılır (ayrıntı) | 0 / 0 / 0 | 0 / 0 / 0 | %2 | %3 | 0 | 0 |
| Bugün kaydırma (1,2 sn) | 0 / 0 / 0 | 0 / 0 / 0 | %10 | %2 | 0 | 0 |
| yemek ekleme (Öğünler, satır + toplamlar) | 6 / 1683 / 854 | 8 / 1220 / 445 | %29 | %43 | 0.0005 | 0.0005 |
| Mebran sohbet açılış | 5 / 360 / 67 | 2 / 193 / 129 | %27 | %5 | 0 | 0 |
| Mebran sohbet kapanış | 2 / 347 / 201 | 5 / 433 / 258 | %16 | %23 | 0 | 0 |

Okuma: sekme geçişlerinin maliyeti görünümün çiziminde (300–500 ms'lik görevler CPU ×4'te), bulanıklık ekli ve eksik
koşular (5 tekrar) arasında ölçülebilir fark yok. Alt sayfa açılışı ve Mebran açılışı iyileşti (uzun görev 1→0,
5→2). **Yetişmeyen, en büyük takılma: yemek ekleme** (CPU ×4'te ~1,2–1,7 sn uzun görev). Profil: JS ~35–45 ms
(CPU ×1), gerisi yerel iş (stil, yerleşim, boyama): her kayıtta bütün Öğünler görünümü yeniden çiziliyor. Düzeltmesi
görünümün kısmi güncellenmesini ister; katalog penceresi yemek ekleme ekranını yeniden yaptığı için birleşimden sonra.
Sekme geçişlerinde CLS 0,02–0,06 önce de vardı (değişmedi).

## Test sonuçları (bu dal)
- `node tools/top-denetimi.mjs` tam koşu: **216 denetim, 0 sorun**, sayfa hatası 0 (119'un 112 denetimi + 104 yeni kare
  ve tur denetimi). `--hizli --yalniz kare,tur` her iki modda 0 sorun.
- `node tools/duman-testi.mjs`: **28/28** (yedek alma adımı da geçti). Not: makine başka işlerle yüklüyken ilk koşuda
  4 adım (açılış süresi 3,9 sn, bölge grafikleri, açık tema, kayıt hızı) düştü; yük kalkınca 28/28. Aynı yükte
  v1.19.0 kopyası da 25/28'di (anlatım kartları, haftalık kontrol, adım).
- `node --test tests/mebra*.test.mjs tests/dil.test.mjs`: 208 test, 207 geçti; düşen `mebra-117` "kutlama: gerçek
  veriden anlar" v1.19.0'da da düşüyor (tarihe bağlı, bu dalla ilgisiz).
- `node --test tests/tanimsiz.test.mjs tests/mebra-tur.test.mjs`: 9/9. İlk yükleme modül testi (hesap.test) geçer:
  yeni modüller tembel.
- `node tools/tasma-denetimi.mjs --hizli`: taşma yok (74 yer).

## Yetişmeyenler
- **Yemek ekleme takılması** (yukarıda): görünümün kısmi güncellenmesi gerekiyor; katalog penceresiyle birleşimden sonra.
- Sekme geçişlerindeki CLS (0,02–0,06) ve görünüm çizim maliyeti (CPU ×4'te 300–500 ms) 119'dan; dokunulmadı.
- "Bana göster" çipi sohbete eklenmedi (diğer pencere bağlayacak; olay hazır).
- Başsız Chrome'da ana iş parçacığı örneklemesi bileşikte akan animasyonu göremez: CPU ×4'te denetim yalnız kaba
  sıçramaları (> 120 px) yakalar; gerçek telefonda bir kez el ile bakılmalı.

## Nerede kaldım
Bütün işler bitti ve commit'li. Yayın yok; koordinatör onayı bekleniyor (KOORDINATOR_NOTLARI "120/hareket — ONAY
BEKLİYOR"). Birleşimde dikkat: `js/ui.js` (sayfaAc sürükleme satırları), `js/mebraEkran.js` (ac/kapat perde),
`js/charts.js` (g-nokta stiline `--x`), `css/app.css` sonundaki `/* ==== 120/hareket ==== */` bloğu, `sw.js` listesi.
