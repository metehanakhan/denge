# 119/apk-hareket — ara not (mola, 11 Aralık)

**Tamamlandı (devamda):** aşağıdaki adımların hepsi yapıldı. Güncel durum `docs/KOORDINATOR_NOTLARI.md` sonundaki
"119/apk-hareket" notunda ve `docs/tasarim/onay/119-apk-hareket/DENETIM.md`'de. Bu not yalnız mola anının kaydıdır.

Dal: `119/apk-hareket` (`on/1.19`'dan). Commit: `36adb6e2` (ARA: denetim aracı). Henüz kod düzeltmesi yok.

## Bulunan kök nedenler (kanıtıyla)

Kanıt aracı: `node tools/top-denetimi.mjs` (başsız Chrome; 412×915, dokunma, Android UA). Seçenekler: `--yalniz
hareket,dokunus,senaryo,bosta`, `--azalt hayir,evet`, `--senaryo <ad parçası>`, `--kok <klasör>`, `--json <dosya>`.

1. **Sohbet, top gezinirken 1.18'in yeni girişlerinden açılınca top yerinde değil (KESİN).** Bugün şeridindeki küre ve
   "Mebran'a sor" düğmeleri `mebraEkran.mebraAc`'ı doğrudan çağırır. Gezinti (`gezin`, `saklan`, `kartSek`) ve yaylı
   dönüş (`birak`) `T.mesgul` koymaz, bu yüzden sohbet açılır ama eski zincir sürer: `gezintiDon` / `birak` sohbetin
   uçuşundan sonra `yerlestir(köşe)` çağırıp topu karşılamadan geri çeker. `saklan`da top bu sırada ekranın dışındadır
   (x = W + 8). Ölçüm: karşılama yerinden 550–688 px uzak (top köşede, 331,757), yay dönüşünde 49–63 px. Sohbet
   kapanınca köşeye döner. 1.18'den önce sohbet yalnız köşedeki toptan açıldığı için bu yarış yoktu.
2. **Sürüklerken parmak kalkma olayı gelmezse top takılır (KESİN).** Uygulama sürükleme sırasında arka plana giderse
   `pointerup`/`pointercancel` gelmeyebilir: `T.durum` sonsuza dek `'surukle'`, top ekranın ortasında şaşkın yüzle kalır,
   boşta hareketler durur (`bostaMi` köşe ister). Ölçüm: 6 sn sonra hâlâ `surukle`, köşeden 350 px uzak.
3. **Bırakınca yay dönüşü sürerken ekran dönerse top ekran dışında kalır (KESİN).** `birak`, `gezintiDon` ve açılış turu
   hedef köşeyi uçuşun başında hesaplar; `resize` yalnız `durum === 'kose'` iken konumu düzeltir. Ölçüm: yatayda top
   köşeden 685 px uzak, 9 sn yerleşmedi.
4. **Durum makinesi yalnız `animation.finished`'e dayanıyor (KANIT: 2/5 koşu).** Arka plan benzetiminde (belge zaman
   çizelgesi `Animation.setPlaybackRate 0` ile dondurulup açılınca) bir uçuşun `finished`'ı çözülmedi; top 9 sn'den uzun
   `gezinti`de, köşeden 194–472 px uzakta, dokunma düğmesi kapalı kaldı. Tek başına koşuda yeniden üretilemedi (zamanlamaya
   bağlı). Zaman aşımı güvencesi gerekiyor.
- **Elenenler:** `.mbr-kure` (şerit) ile `.mb-kure` (top) çakışmıyor (seçici ve JS taraması). Z sırası sorun değil (top 61,
  sohbet 60, alt menü 30, alt sayfa 100 ve `body.kilitli` topu bilerek gizler). Capacitor `KeepRunning` varsayılan açık:
  WebView zamanlayıcıları durdurulmuyor. JS tarafında WebView 100+'te olmayan API yok (`.at()` 92).
- **Eski WebView (100–110) CSS taraması:** `translate:`/`rotate:` bireysel özellikleri (104; top gözleri, `mb-yorunge`,
  `.mb-is-dortlu`, WAAPI `{ translate }` anahtar kareleri), `:has()` (105; topun altındaki boşluk), `dvh` (108;
  `.mb-rh-sayfa`), `color-mix` (111; 19 yer, çoğu başka ekiplerin görünümleri). Hiçbiri topu kaybettirmez; geri dönüş
  yazılacak.
- **Cihaz:** `adb devices` boş. `Hohla_Telefon` AVD (Android 36) var ama makinede 0,9 GB boş bellek kaldığı için
  açılmadı; cihazda doğrulama yapılamadı.

## Denetlenen hareketler

27 boşta hareketin hepsi (normal ve hareket azaltılmış) + 3 olay tepkisi (yudum, tat, onay): başlıyor, bitiyor, top
köşede ve opak. Hata yok. Dokunuş: uzun basış, beş yöne sürükleyip bırakma, touchcancel, üç hızlı dokunuş: geçti
(yukarıdaki 2 hariç). Hareket azaltılmışta ilk koşudaki 8 hata aracın kendi hatasıydı (sohbet tembel yükleniyor);
araç düzeltildi, yeniden koşulmadı.

## Yarım kalanlar

- `js/mebraTop.js`'te hiçbir düzeltme yazılmadı. Tasarlanan plan (aşağıda).
- `tools/top-denetimi.mjs`: `--goruntu` bölümü hiç koşulmadı; `bosta` bölümü koşulmadı.
- Düzeltme öncesi kopya (karşılaştırma için): scratchpad `once/` (js, css, index.html; görseller yok). Silinmişse
  `git show on/1.19:js/mebraTop.js` vb. ile yeniden çıkarılır.

## Sıradaki adımlar (sırayla)

1. Önce/sonra için düzeltme öncesi kopyayla tam koşu: `node tools/top-denetimi.mjs --kok <once> --json once.json`
   ve `--goruntu --etiket once`.
2. `js/mebraTop.js`:
   - `T.durum` erişimcisi (değişim zamanı `durumZaman`; `'kose'`ye girince konum denetimi).
   - `nesil` sayacı + `kes()` (görsel konumu `DOMMatrixReadOnly` ile dondurup topun ve çocuklarının animasyonlarını iptal
     eder) ve zincirlerde `dur(n)` (gezin, saklan, kartSek, gezintiDon, birak, acilisTuru; `saklan`daki `egik`
     `finally`'de iptal).
   - `git`/`uc` ve `bitti`/`oynat`: `finished` YA DA zaman aşımı (süre + 1,5 sn, sonra `finish()`); `oynat` zinciri en
     çok 20 sn.
   - `sohbetKatmani(true)`: durum gezinti / donus / surukle ise `kes()` (kök neden 1).
   - Sürükleme: `lostpointercapture`, görünürlük gizlenince ve 8 sn hareketsizlikte bırak (kök neden 2).
   - `birak`, `gezintiDon` ve turun sonunda köşeyi yeniden hesapla (kök neden 3).
   - Bekçi `bekci()`: 3 sn'de bir ve `resize`, `visualViewport` resize, `orientationchange`, `visibilitychange`,
     `pageshow`, Capacitor `resume` ile çalışır. DOM'da yoksa geri ekler. Geçici durum sınırı aşıldıysa (gezinti 12 sn,
     dönüş 5 sn, tur 20 sn) `kurtar()`. Köşedeyken konum, görünür alan ve opaklık denetlenir. Sohbet durumu açık ama
     `.mb-sohbet` yoksa kurtarır.
   - `prefers-reduced-motion` değişince `kurtar()`/`suzul()`. `visibilitychange`'te `html.sekme-gizli` (CSS'te ölü kural
     vardı).
   - Gözlerde `translate` yoksa `transform` ile anahtar kareler (`CSS.supports`).
3. `css/app.css` sonu, blok `/* ==== 119/apk-hareket ==== */`: `.mb-halka` yalnız düşünürken dönsün; gizli ya da kilitli
   topta CSS animasyonları dursun; `@supports not (translate: 1px)`, `@supports not selector(:has(*))` (body sınıfı
   `mb-top-var` ile), `@supports not (height: 1dvh)` (`.mb-rh-sayfa`) geri dönüşleri.
4. `tests/mebra-top-bekci.test.mjs`: kes/nesil, zaman aşımı, bekçi kurtarma, sürükleme takılması ve sohbet yarışı (DOM
   taklidiyle; `tests/mebra-hareket.test.mjs` örneği).
5. Tam denetim (sonra) + görüntüler (iki tema) `docs/tasarim/onay/119-apk-hareket/`, `DENETIM.md` tablosu, MEBRA.md §2
   notu, KOORDINATOR_NOTLARI "119/apk-hareket" notu.
6. Kapılar: `timeout 900 node --test tests/mebra*.test.mjs tests/dil.test.mjs`, yeni test, araç,
   `timeout 900 node tools/duman-testi.mjs`.

## Son test durumu

Yalnız denetim aracı koşuldu (yukarıdaki sonuçlar). Birim testleri ve duman testi bu dalda henüz koşulmadı. Kod
değişmediği için mevcut testler `on/1.19` ile aynı durumda.
