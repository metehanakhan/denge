# 120/hareket — ara teslim notu

Dal: `120/hareket` (main = v1.19.0'dan). Yayın yok (push, etiket, APK yok). Arayüz yenilikleri ONAY BEKLİYOR.

## Biten işler
- Kare kare top denetimi (`tools/top-denetimi.mjs`, bölüm `kare`): rAF ile her karede topun konumu, ölçeği, opaklık
  zinciri, görünürlüğü, katman sırası, sohbet perdesinin dairesi; sıçrama, kayıp, titreme, iki kopya denetimi.
- Rehberli tur motoru (`js/mebraTur.js`, `js/mebraTurAdim.js`), tetik `kiloa:mebranTur`; denetim bölümü `tur`.
- Sohbet perdesi topun merkezinde açılır ve topa küçülür (önce köşede; top başka yerdeyken ikinci daire görünüyordu).
- Alt sayfa sürükleme parmağı birebir izler, yaylı döner, fırlatınca kapanır (`js/hareket.js`).
- Sayfa sonu boşluğu top köşeden kalkınca değişmez (önce bırakışta tam sayfa yeniden yerleşimi).
- Sekme geçişinde bulanıktan netleşme, grafik noktaları sırayla, düşünme halkası nefes alır, cevapta sevinç sıçraması.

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

## Nerede kaldım
(güncellenecek)
