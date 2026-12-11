# 119/apk-hareket — Mebran topu denetimi

Araç: `node tools/top-denetimi.mjs --hizli` (başsız Chrome; 412×915, dokunma, Android UA, CPU yavaşlatma,
hareket azaltma, sekme / arka plan benzetimi, döndürme, klavye). "Önce": dalın çıktığı nokta (`d9548294`, `on/1.19`)
kopyası (`--kok`). "Sonra": bu dal.
Her denetimde ölçülen: hareket başladı mı, bitti mi; bittikten sonra top DOM'da mı, en az %60'ı ekranda mı, opaklık
≥ 0,9 mu, görünür mü, durum `kose` mi, köşeye en çok 2 px mi, dokunma düğmesi açık mı. Sohbet senaryolarında top
karşılama yerinde mi (4 px).

Toplam: önce 112 denetim, 4 kayıp; sonra 112 denetim, 0 kayıp (boşta döngüde ölçüm düzeltmesi aşağıda).

## Kök nedenler (kanıt)

1. **Sohbet top gezinirken açılınca top karşılamada yok.** 1.18'de gelen Bugün şeridi küresi ve "sor" düğmeleri sohbeti
   top köşede değilken de açar. Gezinti / yay dönüşü zinciri sohbetin uçuşundan sonra topu köşeye geri çekiyordu
   (`saklan`da ekran dışına). Ölçüm (önce): karşılama yerinden 587 px uzak, top (338, 763). Düzeltme: kuşak (`nesil`),
   `kes()`; sohbet açılırken eski zincir kesilir, eski uçuş topu yerleştirmez.
2. **Sürüklerken parmak kalkma olayı gelmezse top ekranda takılı.** Ölçüm (önce): 6 sn sonra durum `surukle`, köşeden
   350 px uzak. Düzeltme: `lostpointercapture`, pencere `blur`, görünürlük gizlenince ve 8 sn parmak olayı gelmezse
   bırakılmış sayılır.
3. **Yay dönüşü sürerken ekran dönerse top ekran dışında kalır.** Ölçüm (önce): (336, 760), yeni köşeden 658 px uzak,
   9 sn yerleşmedi. Düzeltme: zincir sonunda güncel köşe; köşeye girince ve her ekran boyu değişiminde bekçi.
4. **Durum yalnız `animation.finished`'e bağlıydı.** Zaman çizelgesi dondurulup açılınca bir uçuşun bitişi gelmedi (ilk
   ölçümde 5 koşudan 2'sinde top `gezinti`de, köşeden 194–472 px uzak). Düzeltme: `bitis()` olay ya da zaman aşımı
   (süre + 1,5 sn, sonra `finish()`); `oynat` zinciri en çok 20 sn; bekçi süre sınırları.

Elenenler: `.mbr-kure` ile `.mb-kure` çakışması yok; z sırası doğru; Capacitor zamanlayıcıları durdurmuyor; JS'te
WebView 100+'te olmayan API yok.

## 27 hareket ve 3 olay tepkisi

"Biter" sütunu sonra koşusundaki süre (ms). Hareket azaltılmışta hareket oynamaz, top köşede ve opak kalır.

| Hareket | Başlar | Biter (ms) | Bitince köşede, görünür, opak | Hareket azaltılmış | Önce | Sonra |
|---|---|---|---|---|---|---|
| don | evet | 1203 | evet | durağan, köşede | geçti | geçti |
| zipla | evet | 903 | evet | durağan, köşede | geçti | geçti |
| takla | evet | 1120 | evet | durağan, köşede | geçti | geçti |
| yuvarlan | evet | 2129 | evet | durağan, köşede | geçti | geçti |
| salla | evet | 982 | evet | durağan, köşede | geçti | geçti |
| bak | evet | 1660 | evet | durağan, köşede | geçti | geçti |
| sekiz | evet | 2019 | evet | durağan, köşede | geçti | geçti |
| zipzip | evet | 1124 | evet | durağan, köşede | geçti | geçti |
| kucul | evet | 1027 | evet | durağan, köşede | geçti | geçti |
| selam | evet | 1127 | evet | durağan, köşede | geçti | geçti |
| gozKirp | evet | 612 | evet | durağan, köşede | geçti | geçti |
| gezin | evet | 4162 | evet | durağan, köşede | geçti | geçti |
| saklan | evet | 3206 | evet | durağan, köşede | geçti | geçti |
| kartSek | evet | 1910 | evet | durağan, köşede | geçti | geçti |
| uzan | evet | 1129 | evet | durağan, köşede | geçti | geçti |
| jole | evet | 985 | evet | durağan, köşede | geçti | geçti |
| merak | evet | 1725 | evet | durağan, köşede | geçti | geçti |
| bakin | evet | 2041 | evet | durağan, köşede | geçti | geçti |
| uyukla | evet | 5023 | evet | durağan, köşede | geçti | geçti |
| esne | evet | 1720 | evet | durağan, köşede | geçti | geçti |
| heyecan | evet | 1327 | evet | durağan, köşede | geçti | geçti |
| spiral | evet | 1929 | evet | durağan, köşede | geçti | geçti |
| yaprak | evet | 2825 | evet | durağan, köşede | geçti | geçti |
| nabiz | evet | 1628 | evet | durağan, köşede | geçti | geçti |
| gozDevir | evet | 1458 | evet | durağan, köşede | geçti | geçti |
| hapsir | evet | 1524 | evet | durağan, köşede | geçti | geçti |
| dans | evet | 1823 | evet | durağan, köşede | geçti | geçti |
| isinlan | evet | 1726 | evet | durağan, köşede | geçti | geçti |
| olay: su (yudum) | olay | - | evet | durağan, köşede | geçti | geçti |
| olay: öğün (tat) | olay | - | evet | durağan, köşede | geçti | geçti |
| olay: tartı (onay) | olay | - | evet | durağan, köşede | geçti | geçti |

## Dokunuş, senaryo ve boşta döngü

| Bölüm | Denetim | Önce | Sonra |
|---|---|---|---|
| dokunuş | uzun basış | geçti | geçti |
| dokunuş | sürükle: sağ üst köşe | geçti | geçti |
| dokunuş | sürükle: sol alt köşe | geçti | geçti |
| dokunuş | sürükle: ekranın üstü (dışarı) | geçti | geçti |
| dokunuş | sürükle: sağ dışarı | geçti | geçti |
| dokunuş | sürükle: orta, hızlı fırlatma | geçti | geçti |
| dokunuş | sürüklerken iptal (touchcancel) | geçti | geçti |
| dokunuş | sürüklerken arka plan (pointerup gelmedi) | KAYIP: durum surukle, köşeden 350 px uzak | geçti |
| dokunuş | üç hızlı dokunuş | geçti | geçti |
| senaryo | gezinti ortasında arka plan ve dönüş | geçti | geçti |
| senaryo | hareket ortasında animasyonlar donar (uzun arka plan, 4 sn) | geçti | geçti |
| senaryo | ışınlanma ortasında sekme değişimi | geçti | geçti |
| senaryo | saklanırken ekran döner (yatay) ve geri | geçti | geçti |
| senaryo | bırakınca yay dönüşü sürerken ekran döner (yatay) | KAYIP: ekran dışında (336,760), köşeden 658 px uzak oynuyor 2 animasyon bitmedi  | geçti |
| senaryo | köşedeyken ekran döner (yatay) | geçti | geçti |
| senaryo | gezinirken klavye açılır (görünür alan küçülür) ve kapanır | geçti | geçti |
| senaryo | köşedeyken şeritteki küreden sohbet açılır (karşılaştırma) | geçti | geçti |
| senaryo | gezinirken şeritteki küreden sohbet açılır, sonra kapanır | KAYIP: sohbette top yerinde değil: kahraman yerinden 587 px uzak, top (338, 763) (sohbet kapanınca köşeye döndü) | geçti |
| senaryo | kartlara sekerken şeritten sohbet açılır (top karşılamada yerinde) | KAYIP: sohbette top yerinde değil: kahraman yerinden 587 px uzak, top (338, 763) (sohbet kapanınca köşeye döndü) | geçti |
| senaryo | sürükleyip bırakınca, yay dönüşü sürerken şeritten sohbet açılır | geçti | geçti |
| senaryo | kartlara sekerken alt sayfa açılır ve kapanır | geçti | geçti |
| senaryo | uyuklarken su eklenir (olay tepkisi uzun hareketi keser) | geçti | geçti |
| senaryo | sohbet açıkken uygulama arka plana gider, dönüşte geri tuşu | geçti | geçti |
| senaryo | kaydırma sırasında hareket (kayıyor sınıfı) | geçti | geçti |
| boşta | 20 sn doğal döngü (CPU ×4) | geçti | geçti (ilk koşuda 1/56 örnek "saydam 0,02": ışınlanmanın bilinçli sönmesi sürerken ölçülmüştü; araç hareket sürerken saydamlığı saymayacak şekilde düzeltildi, 60 sn yeniden koşuda 167 örnek, sorun 0) |
| dokunuş (azaltılmış) | uzun basış | geçti | geçti |
| dokunuş (azaltılmış) | sürükle: sağ üst köşe | geçti | geçti |
| dokunuş (azaltılmış) | sürükle: sol alt köşe | geçti | geçti |
| dokunuş (azaltılmış) | sürükle: ekranın üstü (dışarı) | geçti | geçti |
| dokunuş (azaltılmış) | sürükle: sağ dışarı | geçti | geçti |
| dokunuş (azaltılmış) | sürükle: orta, hızlı fırlatma | geçti | geçti |
| dokunuş (azaltılmış) | sürüklerken iptal (touchcancel) | geçti | geçti |
| dokunuş (azaltılmış) | sürüklerken arka plan (pointerup gelmedi) | geçti | geçti |
| dokunuş (azaltılmış) | üç hızlı dokunuş | geçti | geçti |
| senaryo (azaltılmış) | gezinti ortasında arka plan ve dönüş | geçti | geçti |
| senaryo (azaltılmış) | hareket ortasında animasyonlar donar (uzun arka plan, 4 sn) | geçti | geçti |
| senaryo (azaltılmış) | ışınlanma ortasında sekme değişimi | geçti | geçti |
| senaryo (azaltılmış) | saklanırken ekran döner (yatay) ve geri | geçti | geçti |
| senaryo (azaltılmış) | bırakınca yay dönüşü sürerken ekran döner (yatay) | geçti | geçti |
| senaryo (azaltılmış) | köşedeyken ekran döner (yatay) | geçti | geçti |
| senaryo (azaltılmış) | gezinirken klavye açılır (görünür alan küçülür) ve kapanır | geçti | geçti |
| senaryo (azaltılmış) | köşedeyken şeritteki küreden sohbet açılır (karşılaştırma) | geçti | geçti |
| senaryo (azaltılmış) | gezinirken şeritteki küreden sohbet açılır, sonra kapanır | geçti | geçti |
| senaryo (azaltılmış) | kartlara sekerken şeritten sohbet açılır (top karşılamada yerinde) | geçti | geçti |
| senaryo (azaltılmış) | sürükleyip bırakınca, yay dönüşü sürerken şeritten sohbet açılır | geçti | geçti |
| senaryo (azaltılmış) | kartlara sekerken alt sayfa açılır ve kapanır | geçti | geçti |
| senaryo (azaltılmış) | uyuklarken su eklenir (olay tepkisi uzun hareketi keser) | geçti | geçti |
| senaryo (azaltılmış) | sohbet açıkken uygulama arka plana gider, dönüşte geri tuşu | geçti | geçti |
| senaryo (azaltılmış) | kaydırma sırasında hareket (kayıyor sınıfı) | geçti | geçti |
| boşta (azaltılmış) | 20 sn doğal döngü (CPU ×4) | geçti | geçti |

## Eski WebView (100–110) uyumu

| Özellik | En düşük Chrome / WebView | Kullanım | Geri dönüş |
|---|---|---|---|
| `translate:` / `rotate:` bireysel özellikler | 104 | top gözleri, `mb-yorunge`, `.mb-is-dortlu`, WAAPI göz kareleri | `@supports not` ile `transform` sürümleri; JS'te `gozKare` (`CSS.supports`) |
| `:has()` | 105 | topun altındaki içerik boşluğu | `body.mb-top-var` sınıfı ile aynı boşluk |
| `dvh` | 108 | `.mb-rh-sayfa` yüksekliği | `min(82vh, 700px)` |
| `color-mix()` | 111 | `.mb-rh-simge` ve başka ekiplerin görünümlerinde 19 yer | yalnız `.mb-rh-simge` için düz renk; diğerleri bu dalın kapsamı dışında, topu etkilemez |
| `Array.prototype.at`, WAAPI `finished` | 92 / 84 | top kodu | gerekmez |

Hiçbiri topu kaybettirmez; eski WebView'da göz ve ikon dönüşleri bozuk görünmesin diye yazıldı.

## Ekran görüntüleri

`once-*` ve `sonra-*`, gece ve gün temalarında: kenara sürükleyip bırakma, yay dönüşü sırasında ekran dönüşü, kartlara
sekerken sohbet açılışı. Görünüm değişmedi (yeni arayüz yok). Görüntü koşusunun zamanlamasında yarışlar
tetiklenmediği için "önce" görüntüleri hatayı göstermiyor; fark yukarıdaki tablodadır.

## Cihazda doğrulanamayanlar

`adb devices` boş; Android öykünücüsü makinede 0,9 GB boş bellek kaldığı için açılmadı. Gerçek WebView'daki arka plan,
uygulamaya dönüş (`resume`), yön değişimi ve Android'in "animasyonları kaldır" ayarı yalnız başsız Chrome benzetimiyle
denendi.
