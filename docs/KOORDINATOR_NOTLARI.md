# Koordinatör ↔ Code iletişim dosyası

Kullanıcı (Deniz) uzakta; koordinatör (Cowork) Code'un sohbet ekranını göremez, yalnızca bu klasörü görür. Bu dosya ikisi arasındaki kanal.

## Çalışma kuralı (Code için)
1. Her prompt bitince: commit at, docs/YOL_HARITASI.md durum satırını ✅ yap, aşağıdaki "Code raporları" bölümüne 5–10 satırlık özet ekle (ne yapıldı, testler, bilinen sorunlar, görsel yolları).
2. Sonra bu dosyanın "Koordinatör notları" bölümünü yeniden oku. "AÇIK" işaretli not varsa önce onu yap, bitince "KAPANDI (commit)" yaz.
3. Sonra sıradaki prompta geç. Sıra: **… → R (1.13.0) → Y1 → Y2 → Y3 → DUR (14 gün telefon testi) → Y4–Y8 kullanıcı onayıyla**. Prompt 15'e (GitHub'a yayın) gelince **dur**: kullanıcı girişi ve onayı gerekiyor.
4. Aynı anda başka bir Code oturumu bu klasörde çalışıyorsa dur ve buraya yaz.
5. **GECE MODU (1 Aralık gecesi, kullanıcı uyuyor; sabah 06:00 TR'de bakacak):** Kullanıcıya soru sorma, onay bekleme. Karar gerekirse en makul ve güvenli seçeneği yap, gerekçesini rapora yaz, devam et. Her prompttan sonra commit at (yarım iş commit'lenmez; büyük işi alt commit'lere böl). Testler kırmızıyken bir sonraki işe geçme. Saat 05:30 TR'de (02:30 UTC) neredeysen o işi temiz bir noktada bitir ve **Prompt Q**'yu yap. Koordinatör saatte bir buraya bakıp not bırakıyor; her commit sonrası bu dosyayı yeniden oku.
6. **BAĞLAM TASARRUFU (kullanıcı isteği):** Gece uzun sürecek, bağlamın dolmasın.
   - Her prompt bitince `docs/DEVAM.md`'yi güncelle (en fazla 15 satır): şu an hangi prompttasın, son commit, sıradaki adım, yarım kalan ne. Bağlam özetlenirse ya da oturum yeniden başlarsa önce CLAUDE.md, sonra DEVAM.md, sonra bu dosyanın "Koordinatör notları" bölümünü oku ve oradan devam et.
   - Büyük dosyaları baştan sona okuma; `grep -n` ile yeri bul, yalnız o aralığı oku.
   - Test ve duman testi çıktısını `| tail -30` ile kırp; yalnızca başarısızları incele.
   - Ekran görüntülerine yalnızca gerektiğinde bak; hepsini tek tek açma.
   - Bitmiş promptların ayrıntısını yeniden okuma; YOL_HARITASI'ndan yalnızca sıradaki promptun bölümünü oku.

## Koordinatör notları
- **AÇIK — Y3'ten hemen sonra (koordinatör tasarımı, onaylı): Koç ve sağlık kartları.** Kaynak: **`docs/tasarim/onay/UYARI_KARTLARI.md`** + `uyari-kartlari.png/.html`. Tek bileşen `kocKarti` (bilgi / dikkat / saglik / acil); kırmızı yalnız `acil`. Y1–Y3'te eklenen bütün arayüzler (hızlı kayıp, aşırı kısıtlama, ilaç, böbrek protein satırı + "Denge önerisi / Doktorumun önerisi", kilitli hız seçeneği nedeni, tansiyon, haftalık kontrol donması, yedek satırı) buna göre. Görüntüleri `docs/tasarim/onay/` altına koy ve **onay bekle; yayın yok**.
- **AÇIK — ŞİMDİ (kullanıcı, 3 Aralık 16:30): Y3 sonrası YAYINLAMA.** Kullanıcı Y2'nin uyarı kartı tasarımını beğenmedi; koordinatör Y1–Y3'te eklenen bütün arayüz parçalarının yeni tasarımını hazırlıyor (uyarı/bilgi kartları, yedek satırı, haftalık kontrol "değiştirmedik" kartı, profil protein ve hız satırları). Y3'ü bitir, commit at, **push / etiket / APK yapma**; tasarım belgesi gelince uygula, sonra birlikte yayınlarız. Yeni kural CLAUDE.md'de: "Tasarım onayı".
- **Y1–Y3 KAPANDI (3ea63e7, e1dd312, 169df50; v1.13.3); Y4–Y8 AÇIK, 14 gün telefon testinden sonra kullanıcı onayıyla — AÇIK — 1.13.0'dan sonra (koordinatör, 3 Aralık): Prompt Y (Gemini görüşü, değerlendirilmiş).** Kaynak: **`docs/bilim/GEMINI_DEGERLENDIRME.md`**. Sıra: **Y1 veri koruma ve otomatik yedek** → **Y2 sağlık güvenliği** → **Y3 Kalman hafta sonu düzeltmesi ve yeterlilik kapısı** (referans.py ve enerji-vektor.json güncellendi; yeni `kalman_hafta_sonu` vektörü) → **DUR**: kullanıcı 14 günlük telefon testine başlar, bu sürede yalnızca hata düzeltme. Y4–Y8 kullanıcı onayıyla. Not: Bu dosyayı düzenlerken diskteki güncel hâlini yeniden oku; koordinatör notları iki kez senin yazmanla kayboldu.
- **KAPANDI (6593bdf, bu tarzla yapıldı) — AÇIK — Simge kutusu tarzı değişti (kullanıcı seçimi, 3 Aralık): "5, koyu kutu + ışıltı".** Renkli degrade kutu + beyaz glif tarzı **iptal**. Koyu mürekkep kutu (#1A2340 / Gün'de #14201B), köşesinden konu renginde bulanık ışık, glif konu renginde degrade dolu. Referans: `docs/tasarim/yeni/simgeler/simgeler-5.png` ve `svg5/` (kutu dahil 12 SVG). SIMGELER.md güncellendi. Bu tarzı zaten uyguladıysan değiştir.
- **KAPANDI (çekim zamanlamasıydı: araç artık içerik, görseller ve manken yüklenene dek bekler, kırık görseli raporlar; duman testine "içerik yüklenir" adımı) — AÇIK — R6–R8 ekran görüntülerinde görülenler (koordinatör, 3 Aralık 13:45):** (1) `olcum-olc-sonra-telefon-koyu-dolu.png`: "Belin kaç cm?" üstündeki küçük görsel **kırık resim simgesi** (dosya yolu yok ya da Sar karesi üretilmemiş). (2) `vucut-sonra-telefon-koyu-dolu.png`: Ölçüm ana sayfasında **3B manken görünmüyor**, boş kutu ve dikey bir çizgi var. (3) `ogunler-sonra-telefon-koyu-dolu.png`: yalnızca **iskelet (yükleniyor) kutuları** var, içerik yok. Görüntü çok erken alındıysa çekim aracını içerik yüklenince çekecek şekilde düzelt; gerçek hataysa düzelt. Her üçü için duman testine "görsel yüklendi (naturalWidth > 0), manken çizildi, öğün kartları dolu" denetimi ekle.
- **AÇIK — R içinde (kullanıcı seçimi, 1 Aralık): Karşılama fontu Unbounded 600** (Instrument Serif değil). Ayrıntı: YENIDEN_TASARIM.md "Karşılama yazısı". R'ye başlamadan önce yazdıysan Instrument Serif'i kaldır.
- **AÇIK — ŞİMDİ (kullanıcı, telefonda APK, 1 Aralık): Tam ekran bozuk; telefonun üst çubuğu (saat, pil) uygulamanın üstüne biniyor.** Android 15+ ve Capacitor 8'de uygulama kenardan kenara (edge-to-edge) çiziliyor. Çözüm sırası: (1) `index.html` viewport'unda `viewport-fit=cover`; (2) bütün üst başlıklar, alt sekme çubuğu, alt sayfalar, kart penceresi ve tam ekran katmanlar `env(safe-area-inset-top/bottom/left/right)` ile boşluk alsın (tek yerde CSS değişkeni: `--ust-bosluk`, `--alt-bosluk`); (3) Android WebView `env()` değerini 0 veriyorsa Capacitor 8'in sistem çubukları / güvenli alan desteğini (capacitor.config `android.adjustMarginsForEdgeToEdge` ya da SystemBars API'si — Capacitor 8 belgesine bak) ya da `@capacitor/status-bar` ile çubuk rengini zemine uydurup içerik boşluğunu ayarla; (4) durum çubuğu simgeleri koyu temada açık, açık temada koyu olsun; alt gezinme çubuğu (jest çizgisi) sekme çubuğunun üstüne binmesin. Test: duman testine 390×844'te `--safe-top:47px; --safe-bottom:34px` benzetimiyle hiçbir öğenin üst 47 / alt 34 px içine girmediğini denetleyen adım; TELEFON_TESTI.md'ye madde. Bir sonraki tasarım turunda (R) en başta yapılacak.
- **KAPANDI (commit "Birimler her sayının yanında; mezura etiket düzeltmesi") — AÇIK — ŞİMDİ, SIRADA'dan önce (kullanıcı geri bildirimi, 1 Aralık 10:40): Rakamların yanında birim yok.** Bugün'de "1.112 yediğin", "1.950 günlük hedefin" çıplak sayı; hangi birim olduğu anlaşılmıyor (koordinatörün taslağında da eksikti, kimlik brifinin hatası). Kural: **ekranda görünen her ölçü sayısı biriminiyle yazılır**: kcal, g, kg, cm, mg, bardak, adım, dk, saat, %. Birim sayıdan küçük ve soluk, aynı satırda ("1.112 kcal"), yüksekliği sayının ~%40'ı.
  1. Bütün ekranları tara: Bugün (yediğin, hedef, hareket eki, makrolar, su, adım), Öğünler (öğün toplamları, satır kalorileri), Ölçüm (ölçüler, yağ oranı), İlerleme (kilo, değişim, haftalık hız, harcama), haftalık kontrol ve özet hikâyeleri, kart pencere çizimlerindeki sayılar, paylaşılabilir görseller, bildirim metinleri.
  2. Mezura şeridi: etiketlere birim gerekmez, ama hedef yazısı "hedef 1.950 kcal" olsun. **Hata:** Dolu (sarı) bölgede 1.000 etiketi görünmüyor (500 ve 1.500 var, değer 1.112). Dolu bölgede de bütün etiketler lacivert çizilsin; 0–hedef arası hiçbir etiket kaybolmasın. Neden: `js/ui.js` ~261 `keser(x(d))` dolu kenarını kesen etiketi bilerek atlıyor. Atlamak yerine etiketi iki renkli çiz (aynı `<text>` iki kez: biri `clipPath` ile dolu alana kırpılmış lacivert, biri boş alana kırpılmış soluk), böylece kenar etiketin üstünden geçse de rakam tam okunur. Hedef çizgisiyle çakışmada etiketi çentiğin soluna al.
  3. Test (`tests/kimlik.test.mjs`): `.buyuk-sayi`, `[data-say]` ve satır rakamlarının her birinin yanında boş olmayan birim öğesi (duman testinde demo veriyle bütün ana ekranlar, DOM taraması). Mezura testi: deger=1112, hedef=1950 → 500, 1.000, 1.500 etiketlerinin hepsi var.
  4. KIMLIK.md'ye "Birim kuralı" maddesi ekle. Tek commit: "Birimler her sayının yanında; mezura etiket düzeltmesi".
- **KAPANDI (commit "Açık not: haftalık menü içe aktarma hatası, tanımsız ad taraması ve 1.6.1") — KRİTİK (koordinatör denetimi, 30 Kasım 21:58):** Haftalık menüde "Bu haftayı otomatik doldur" çalışmıyor. `js/haftalikEkran.js` satır ~47 `gunlukSodyumSiniri` kullanıyor ama `./calc.js`'ten içe aktarmıyor → `ReferenceError: gunlukSodyumSiniri is not defined`, plan oluşmuyor, alışveriş listesi de boş kalıyor. Prompt 14'ten beri bozuk; birim testleri arayüz yolunu kapsamadığı için yakalanmadı. Düzelt + duman testine "Haftalık menü → otomatik doldur → plan 7 gün → alışveriş listesinde reyon başlığı" adımını ekle. Ayrıca tüm `js/*Ekran.js` ve `js/views/*.js` dosyalarında tanımsız tanımlayıcı taraması yap (ör. `node --check` yetmez; basit bir ESLint-benzeri `no-undef` betiği tools/ altında, bağımlılıksız) ve test zincirine ekle.

- **BİLGİ — Koordinatör denetimi sonucu (v1.5.0, 30 Kasım):** 133/133 birim testi yeşil; ESLint no-undef taramasında tek hata yukarıdaki. Bulutta Playwright ile demo veriyle 5 ekranda ~200 düğmeye tek tek basıldı (+ açılan alt sayfalarda ilk 6 düğme): sayfa hatası yok. Uçtan uca: kurulum, tek satır kayıt (4 kalem), arama+porsiyon, su, çay sayacı, tartı, bel ölçüsü (iki ölçüm ortalaması), açık tema, yedek indir + geri yükle çalışıyor. Servis çalışanı 69 dosyayı önbelleğe alıyor (localhost'ta bilinçli kapalı).
- **KAPANDI (commit "Capacitor 8 yükseltmesi") — KARAR (Code, Prompt S, 30 Kasım):** Kurulu `@capgo/capacitor-health` 7.2.15'te yalnızca adım, kilo, mesafe, kalori, nabız türleri ve `readSamples` var. Egzersiz (`queryWorkouts`), uyku, dinlenme nabzı, HRV, SpO2, vücut yağı, tansiyon, beslenme yazma, geçmiş izni ve günlük toplama (`queryAggregated`) yalnızca 8.x'te (son 8.14.1; `@capacitor/core >= 8`). **Mevcut APK'da adım eşitlemesi büyük ihtimalle hiç çalışmıyordu**: kod 7.2.15'te olmayan `queryAggregated`'ı çağırıyordu (hata sessizce yutuluyordu). Prompt S kodu sürümü `getPluginVersion` ile algılıyor: 7.x'te adımı `readSamples` ile güne topluyor (çift kaynakta büyüğü) ve yalnızca adım+kilo istiyor; 8.x'te bütün türler. Saat verilerinin gelmesi için Capacitor 7 → 8 yükseltmesi gerekiyor (`@capacitor/*`, local-notifications, mlkit barcode ve health 8.x; package-lock yenilenir; Android projesi CI'da her seferinde `cap add android` ile üretildiği için başka değişiklik az). Burada Android SDK olmadığından derlemeyi doğrulayamıyorum; yükseltmeyi Prompt 15'te (CI ilk kez çalışınca) yapmayı ya da senin onayınla şimdi yapmayı öneriyorum.
- **KAPANDI (commit "Açık not: icons/*/android mipmap'leri git'te, .gitignore /android/") — KRİTİK (koordinatör denetimi, 1 Aralık):** APK derlemesi CI'da kırılacak. `.gitignore` 3. satırdaki `android/` kalıbı kök Android projesiyle birlikte `icons/f6/android/`, `icons/mevcut/android/`, `icons/t6/android/` klasörlerini de yok sayıyor (`git check-ignore -v icons/f6/android/mipmap-mdpi/ic_launcher.png` → `.gitignore:3:android/`). Mipmap'ler hiç commit edilmemiş; CI `ikonlar.py` çalıştırmadığı için `android_hazirla.py` "icons/f6/android/mipmap-mdpi/ic_launcher.png yok" diye düşer (temiz checkout'ta `tests/android.test.mjs` de aynı hatayla kırmızı). Düzelt: kalıbı `/android/` yap, üç mipmap setini commit et, ve temiz checkout'u taklit eden bir test ekle (`git ls-files icons/*/android` boş olmasın ya da test `git archive HEAD` kopyasında çalışsın). Prompt A'yı bitirdikten sonra, T2'den önce.
- **KAPANDI (commit "Capacitor 8 yükseltmesi") — KARAR — Capacitor 8 yükseltmesi (koordinatör, 1 Aralık):** Onaylandı, şimdi yap (A ve yukarıdaki KRİTİK nottan sonra, T2'den önce), **ayrı commit** olarak ("Capacitor 8 yükseltmesi", geri alınabilsin). `@capacitor/*` 8.x, `@capacitor/local-notifications` 8.x, `@capacitor-mlkit/barcode-scanning` 8.x, `@capgo/capacitor-health` 8.x; package-lock yenile. CI zaten Node 22 + JDK 21. `android_hazirla.py` yeni şablonda (minSdk/targetSdk, MainActivity, manifest) çalışıyor mu sahte proje testini 8.x şablonuna göre güncelle. 7.x algılama yolunu koru (eski APK'dan yükseltmede zararsız). Gerçek derleme doğrulaması Prompt 15'teki ilk CI çalışmasında; TELEFON_TESTI.md'ye "saat verileri 8.x ile geliyor mu" maddesini işaretle. Ayrıca bu, mevcut APK'da adım eşitlemesinin hiç çalışmadığı bulgusunu kapatıyor — iyi yakaladın.
- **KAPANDI (commit "Vücut sekmesi Ölçüm oldu") — AÇIK — ŞİMDİ, küçük (kullanıcı isteği, 1 Aralık sabah): "Vücut" sekmesinin adı "Ölçüm" olsun.** Alt sekme çubuğu, ekran başlığı, yan menü/tablet gezinme, tanıtım turu ve hikâye metinleri, (?) açıklamaları, bildirim ve koç metinlerindeki "Vücut sekmesi / Vücut > …" gönderimleri, docs/TELEFON_TESTI.md ve duman testi seçicileri. Kod içi tanımlayıcılar (vucut.js, `#vucut` rotası) değişmesin; eski `#vucut` bağlantısı çalışmaya devam etsin. Sekme simgesi mezura/şerit metre olsun (insan silueti değil). Bunu A2'den önce yap; tek commit: "Vücut sekmesi Ölçüm oldu".
- **KAPANDI (commit "A2: kart pencere anlatım ve ayar yönlendirmeleri") — AÇIK — ŞİMDİ (T2'nin ortasında olsan da önce bunu yap), A2: anlatım biçimi değişikliği (kullanıcı kararı, 1 Aralık):** Prompt A'nın tam ekran hikâyesi **istenen biçim değil**. Kullanıcı: "küçük kartlar, açılır pencere, arkada bulanık; anlatım bitince otomatik kapanacak ya da sonda o ayara / o uygulamaya yönlendirecek." Güncel referans: `docs/anlatim/prototip.html` (yeniden aç; telefondaki satırların (?) simgeleri çalışıyor). js/hikaye.js'i buna çevir; 68 konunun içeriği kalabilir:
  1. **Pencere:** ekranın ortasında kart pencere (kenarlardan ~18 px, yükseklik ~540 px / ekranın en çok %75'i; tablette en çok 420 px genişlik), köşe 28 px, açılırken hafif büyüme. Arkası **mevcut ekran**, `backdrop-filter: blur(10px)` + koyu perde (desteklemeyen WebView'da yalnızca %70 koyu perde). Pencere dışına dokunmak kapatır; Android geri tuşu kapatır.
  2. İçeride kaydırmalı kartlar, üstte ilerleme şeridi, sol üstte konu adı, × düğmesi. Çizimler ~220 px yüksekliğe sığsın; 3B manken yakın çekimleri de pencereye sığacak şekilde.
  3. **İki tür konu:** (a) *Bilgi* (bilgi kartları, terimler, koç "Neden?", nasıl hesapladık): son karttan 4 sn sonra kendiliğinden kapanır; son kartta uygulama içi eylem varsa ("Bir öğün ekle") kapanmaz, eyleme götürür. (b) *Kurulum / izin rehberi*: son kartta **[Sonra] [Asıl eylem]** iki düğme; asıl eylem kullanıcıyı doğrudan ilgili Android ayarına ya da uygulamaya götürür, kendiliğinden kapanmaz. Ara kartlarda da eylem olabilir ("Play Store'da aç").
  4. **Yönlendirme hedefleri** (`js/yonlendir.js`, tek yer; APK'da yerel, web'de açıklayıcı bildirim):
     - Health Connect izinleri (Denge için): Android 14+ `android.health.connect.action.MANAGE_HEALTH_PERMISSIONS` + `android.intent.extra.PACKAGE_NAME`; 13 ve altı `androidx.health.ACTION_HEALTH_CONNECT_SETTINGS`. Health eklentisinin 8.x'te ayar açan bir yöntemi varsa onu kullan.
     - Health Connect yüklü değilse (Android 13 ve altı): Play Store `com.google.android.apps.healthdata`.
     - Health Sync: yüklüyse uygulamayı aç, değilse Play Store `nl.appyhapps.healthsync`.
     - Huawei Health: yüklüyse aç (`com.huawei.health`).
     - Bildirim ayarları: `Settings.ACTION_APP_NOTIFICATION_SETTINGS` (+ `EXTRA_APP_PACKAGE`); tam zamanlı alarm gerekiyorsa `ACTION_REQUEST_SCHEDULE_EXACT_ALARM`.
     - Kamera izni (barkod) kalıcı reddedildiyse: `ACTION_APPLICATION_DETAILS_SETTINGS`.
     - Pil optimizasyonu (bildirimler gecikirse): `ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS`.
     Bunun için `AppIconPlugin.java` yanına küçük bir `AyarAcPlugin.java` (intent başlat, paket yüklü mü, uygulamayı aç) ekle; android_hazirla.py kaydetsin; Android 11+ paket görünürlüğü için manifest'e `<queries>` (üç paket); sahte proje testine dahil et.
     - Kullanıcı ayardan dönünce (uygulama öne gelince) durumu yeniden kontrol et; izin verildiyse "Bağlandı ✓" bildirimi göster ve rehberi bir daha önerme.
  5. **Kurulum rehberleri (yeni):** "Saat verilerini bağla" (Huawei → Health Sync → Health Connect → Denge izinleri; 4 kart, prototipteki gibi), "Bildirim izni" (2 kart), "Kamera izni" (2 kart), "Bildirimler gecikiyorsa" (pil optimizasyonu, 2 kart). hcEkran.js'deki uzun Huawei kurulum kartı bu rehberle değişsin; Health Connect satırındaki (?) ve "Bağlan" akışı rehberi açsın; bildirim izni kapalıyken Hatırlatıcılar sayfasındaki uyarı rehberi açsın.
  6. Health Sync için "ücretsiz" deme: deneme süresi var, sonra tek seferlik ücretli.
  Testler ve duman testi bu biçime göre (pencere dışına dokununca kapanır, bilgi konusu son karttan sonra kapanır, rehber son kartta kapanmaz ve `yonlendir` çağrılır — web'de sahte). Ekran görüntülerini docs/tasarim/anlatim/ altında yenile. Sürüm 1.8.1, commit "A2: kart pencere anlatım ve ayar yönlendirmeleri". Sonra T2'ye kaldığın yerden devam.
- **BİLGİ — Prompt M'nin 1. ve 2. adımı hazır (koordinatör, 1 Aralık 02:15 TR):** Code 00:49'dan beri boştaydı. Gece boşa gitmesin diye koordinatör `js/enerji.js` (Navy, RFM, Deurenberg, `yagOrani`, `kgEnerji`, `Hall` + `bakim()`, `kalman` + 4σ olağandışı tartı kapısı, `guvenDuzeyi`) ve `tests/enerji.test.mjs`'yi (6 test, referans vektörleriyle birebir, %25 eksik yazma testi dahil) yazdı ve bu bilgisayarda çalıştırdı: yeşil. **Commit edilmedi** (bu klasörde git silme izni yok; koordinatör commit atarsa .lock dosyası kalabilir). Sen gözden geçir, gerekirse düzelt, kendi commit'ine al. Prompt M'de bu iki adımı atla, 3. adımdan (calc.js entegrasyonu) başla. Not: referans.py'de 4σ kapısı yok; vektör senaryosunda tetiklenmediği için sonuçlar aynı.
- **AÇIK — ONAYLANDI: V2 kalıntıları (ef1e6b4):** e09–e15 yan görünümde şort ön çıkıntısı büyük ölçüde gitti, pazu/omuz yumrusu düzelmiş. Kapandı sayılabilir.
- **T2'ye ekle — V2 küçük kalıntılar (koordinatör, 1 Aralık):** Önden görünüm iyi, balon şort çözülmüş. Ama yan görünümde (açı −90°) BKİ ≥ 33 varyantlarında (e09–e15) şortun ön alt kısmı karın altından öne doğru sivri bir çıkıntı yapıyor; karın şortun üstüne sarkmalı, şort ön yüzü karın çizgisini izlemeli. e15'te (BKİ 42) sol omuz/üst kolda yumru var. e13–e15 yan profilde karın, ön görünüme göre az çıkıyor. Bunları T2 sırasında render betiğinde düzelt; tüm seti yeniden render etmek gerekirse yalnızca e09–e15 ve k karşılıkları.
- **SIRADA (T2'den sonra, küçük işler):** — KAPANDI (commit "SIRADA 1–3 ve 1.12.1"; 1505964, d8a581e)
  1. *Hesap verme ortağı:* Haftalık özeti (kilo trendi, kayıt günü, bel değişimi; yemek ayrıntısı yok) tek dokunuşla WhatsApp'a paylaşılabilir kart/görsel olarak üret; isteğe bağlı, varsayılan kapalı. Sosyal destek kilo vermede kanıtlı.
  2. *Uyku apnesi uyarısı:* Boyun ≥ 43 cm (erkek) / ≥ 41 cm (kadın) ve BKİ ≥ 30 ise Sağlık'ta tek seferlik kısa soru: "Horluyor musun / gündüz uykulu musun?" — evetse "doktora danış" kartı (STOP-Bang mantığı, tanı değil).
  3. *Onay pencereleri:* Yedekten geri yükle ve Tüm verileri sil yerel `confirm()` kullanıyor; uygulamanın kendi onay alt sayfasına çevir (premium görünüm + APK'da tutarlı).

## Code raporları

### Prompt B — Beden asistanı (v1.4.0)
- Yeni: js/beden.js (saf öneri motoru), js/beden-tablolari.js (20 tablo, 11 marka + EN 13402 + Türkiye genel), js/bedenEkran.js (Vücut > Bedenim kartı, asistan, Mağazadayım, kendi tablon, beden geçmişi). Hepsi tembel yükleniyor; ilk yükleme ağacı değişmedi.
- Örnek tutuyor: göğüs 125 → Zara yok, H&M 2XL, Nike XXL, LCW 3XL; "H&M'de XL'ye göğüs 6 cm, bel 15 cm".
- Ölçü: isteğe bağlı "Pantolon beli" ve "İç bacak boyu" (Vücut > Ölçülerim > Giyim için; fotoğraf yerine SVG çizim; 3D manken ve ölçü günü etkilenmedi).
- Arada → rahat büyük / oturan küçük; kalıp tercihi giysi türüne göre; Dar/Tam/Bol geri bildirimi marka+tür başına ±2 cm (en fazla ±6); 30 günden eski ölçüde uyarı ve düşük güven; alt bedene geçince kutlama + "Bir beden küçüldün" rozeti; İlerleme'de beden geçmişi ve kilo dışı ilerleme satırı; Bugün'de (göğüs ölçüsü varsa) ve Daha'da "Mağazadayım".
- Veri dürüstlüğü: yalnızca Nike resmî sayfası açılabildi; diğerleri "Yaklaşık" etiketli. Ayrıntı: docs/beden/KAYNAK_TABLOLAR.md "Code doğrulaması". Kadın tablosu yok (kendi tablon ekle var).
- Testler: 131/131 (tests/beden.test.mjs 10 test + hesap'ta kendi tablon/yedek testi), duman testi 12/12.
- Görseller: docs/beden/ekran/ (telefon koyu/açık, tablet).

### Prompt İ — Seçilebilir uygulama simgesi (v1.5.0)
- tools/ikonlar.py üç simgeyi üretir (icons/f6, icons/mevcut, icons/t6: web ikonları + Android mipmap seti; c2pa üst verisi ayıklandı). Kök icons/ ve manifest artık F6. Renkler/alias adları tek yerde: icons/simgeler.json.
- Web: Daha > Görünüm > "Uygulama simgesi" (üç yuvarlak önizleme, seçilide onay); profil.simge (yedekte). Yan menü, kurulum ve Hakkında logosu ile favicon seçilen simgeyi kullanıyor; favicon ilk boyamadan önce ayarlanıyor. Tarayıcıda doğrulandı: Mevcut seçilince logo + favicon değişti, yenilemede korundu.
- APK: tools/android_hazirla.py → başlatıcı filtresi ana activity'den alias'lara taşındı (DengeF6 açık, DengeMevcut/DengeT6 kapalı), mipmap + adaptif ikon + renkler, AppIconPlugin.java (get/set, DONT_KILL_APP) ve MainActivity'de kaydı. CI'daki ImageMagick adımı kaldırıldı; www ve Pages'e Android mipmap'leri girmiyor.
- Test: tests/android.test.mjs (Capacitor 7 şablonunu taklit eden sahte projede betik çalışır; alias/eklenti/kaynaklar denetlenir) + simge dosyaları testi. 133/133.
- Doğrulanamayan: gerçek telefonda simge değişimi (Android SDK yok) → docs/TELEFON_TESTI.md'ye 2 madde eklendi.
- Görsel: docs/ikon-onerileri/secilen/ana-ekran-onizleme.png (README'de).

### Prompt V2 — 3D manken cilası (v1.6.0)
- Balon: ayrı giysi ağı yoktu, şort zaten gövdede malzeme bölgesiydi; balon geometrinin kendisiydi. Erkek BKİ ≥ 33'te çözücü kalçayı −2,0'a dayayıp uyluğu +2,2'ye şişiriyordu. Bölge başına ağırlık sınırı + kilo makrosu + uyluk başvurusu düzeltildi; 32 varyant ±%6'da, komşu seviyeler arasında sıçrama yok.
- Yüzey: normaller yeniden hesaplanıyor, Subdivision 2 (görünüm + render); kil tene hafif SSS, kenar ışığı, şortta mat kumaş + örgü pürüzü. Tema başına ayrı render seti yapılmadı (seti ve süreyi ikiye katlıyor), CSS tonlama + iki katmanlı temas gölgesi.
- Halkalar: varsayılan 4 temel bölge, "Tüm ölçüler" ile 11; seçili parlak/kalın, diğerleri %35; etiket çizgileri yatay-dikey (gövdeyi çaprazlamıyor).
- Yanlış örnekler: bel 1. eğik şerit + kırmızı ok, 2. karın içeride + kırmızı halka + "Nefesini tutma"; her yanlışta kırmızı işaret. Eski hata düzeldi: uyluk/baldır yanlış örneklerinde şerit ters yöne kaydırılıyordu.
- Testler: 135/135 (yeni: bel iki yanlış örnek, 4/11 halka ve çizgi geometrisi); duman testi Vücut adımı güncellendi. Boyut: ilk yük ≈ 278 KB.
- Görseller: docs/tasarim/vucut3d/README.md "Cila" bölümü ve docs/tasarim/vucut3d/cila/.

### Açık not — Haftalık menü "otomatik doldur" (v1.6.1)
- Düzeltme: js/haftalikEkran.js `gunlukSodyumSiniri`'ni calc.js'ten içe aktarıyor.
- tools/tanimsiz.mjs: bağımlılıksız no-undef taraması (küçük sözcük ayırıcı: dize, şablon ${…}, düzenli ifade, yorum; kapsamdan bağımsız bildirim kümesi). js/ ve sw.js'in tamamını tarar; tek bulgu bu hataydı (koordinatörün ESLint sonucuyla aynı). `node tools/tanimsiz.mjs` ya da `node --test` (tests/tanimsiz.test.mjs: birim durumları + "projede tanımsız başvuru yok").
- Duman testi: yeni adım "Haftalık menü: otomatik doldur → 7 gün → alışveriş listesinde reyon başlıkları" (sayfa hatası da denetleniyor). İçe aktarma geri alınınca adımın düştüğü doğrulandı. 13/13.
- Testler: 139/139.

### Prompt S — Akıllı saat verileri (v1.7.0)
- js/hcVeri.js (saf, testli): egzersiz → Hareket ("saat" rozeti, başlangıç saati, kaynak adı; aynı gün aynı tür elle girildiyse eklenmez; silinen geri gelmez, düzeltilen ezilmez; kcal = saat ile MET %25'ten fazla farklıysa küçüğü), uyku (oturum + evreler → uyanılan gün; derin/REM payı; elle/düzeltilen gece öncelikli), dinlenme nabzı (gün başına; 4 haftada ≥ 3 atım düşüş → İlerleme'de "Kondisyonun iyileşiyor"), HRV ve SpO2 yalnızca gösterge (3 gece üst üste %92 altı → Sağlık'ta yargısız "doktora danış"), tartının vücut yağı ayrı seri (Navy ile karışmaz), tansiyon (çift eklenmez), Denge'nin kendi yazdığı kayıt geri okunmaz, kaynak adı paketten ("Huawei Health", "Health Sync").
- js/saglikbag.js: sürüm algılama, tür başına aç/kapat, 8.x'te adım `queryAggregated` (HC çift sayımı ayıklar), geçmiş izni varsa ilk eşitlemede 12 ay kilo+adım (kurulum öncesi tartılar "geçmiş" etiketli), beslenme yazımı (tamamlanmış ve yazılmamış günler, kcal + protein), tanılama özeti. Eşitleme açılışta ve öne gelince (var olan), aynı anda iki eşitleme olmaz.
- js/hcEkran.js (Daha > Health Connect, tembel): izin gerekçeleriyle tür listesi, son eşitleme + köprü gecikmesi notu, "Şimdi eşitle", "Hangi veri geliyor?" (son 7 gün sayı/kaynak/son kayıt/hata), uygulama önceliği kartı (8.x'te ayarları açar), Huawei → Health Sync → Health Connect kurulum kartı.
- APK izinleri (tools/android_hazirla.py): READ_EXERCISE/SLEEP/RESTING_HEART_RATE/HEART_RATE_VARIABILITY/OXYGEN_SATURATION/BODY_FAT/BLOOD_PRESSURE/HEALTH_DATA_HISTORY, WRITE_NUTRITION.
- Doğrulama: sahte 8.x eklentisiyle tarayıcıda uçtan uca (9 tür okundu, kurallar tuttu, sayfa hatası yok); sahte 7.x ile yalnızca adım+kilo istendiği doğrulandı. Gerçek saat/telefon: docs/TELEFON_TESTI.md "Akıllı saat" (14 madde).
- Testler: 146/146 (tests/hc.test.mjs 7 yeni), tanımsız ad taraması temiz, duman testi 13/13. Web sürümü etkilenmiyor (eklenti yoksa her şey eskisi gibi).
- Görseller: docs/tasarim/saat/ (Health Connect bağlı/değil, tanılama, Bugün hareket, Sağlık kartı, uyku, nabız, kilo dışı ilerleme).

### Prompt A — Görsel anlatım dili (v1.8.0; S 1.7.0'ı aldığı için)
- js/hikaye.js (ortak bileşen, prototipteki davranış): tam ekran bulanık zemin, ilerleme şeritleri, sağ %65 / sol %35 dokunma, 50 px kaydırma, ←/→/Esc, Android geri tuşu (katmanEkle), 6 sn otomatik ilerleme + basılı tutunca durma, son kartta durur; kart görününce çizim yeniden oynar; role=dialog, aria-live "Kart 2 / 4: başlık", odak ×'te, ekran okuyucuya ileri/geri düğmeleri. Azaltılmış harekette ne geçiş ne otomatik ilerleme. Okunan konular `okunanHikayeler`'e; bilgi kartı okunduğunda program görevi (gorulenKart) işaretlenir.
- js/hikayeCizim.js: ~30 yeniden kullanılabilir çizim (yakıt deposu, giren/harcanan, halka, tabak, el ölçüleri, tartı + trend, bardak, uyku, adım, mezura, kaşık yağ, ekmek, çay + şeker, tuzluk, saat, hafta, numaralı adım, kalkan…); renkler tema sınıflarıyla (açık temada kontrast ayrı), emoji yok, yanıp sönme yok.
- js/hikayeler.js: 68 konu — 22 bilgi kartı, 8 terim (?), 19 görev "Nasıl?", "Doğru ölçü için" + 13 bölge (3B manken yakın çekimleri, belde "Nefesini tutma"), kurulum "Nasıl hesapladık?" (kaydedilmemiş profilin sayıları), hoş geldin, 3 koç "Neden?" (plato, yağsız kütle, tartı sıçraması). Kişisel sayılar plandan (Deniz: 2.120 kcal, 153 g).
- Bağlantılar: (?) mercan rozet → mini hikâye; Bugün "Günün bilgisi" önizleme; Daha > Bilgi kartları listesi (okunanlar işaretli); görev "Nasıl?" (son kart görevi başlatır); Vücut ölçü kartı ve bölge kartı (adım listesi + hata/neden paragrafları kalktı); kurulum; plato ve yağsız kütle uyarıları tek cümle + "Neden?"; tartı sıçraması bildiriminde "Neden?"; Sodyum notunda "Neden?". Kavram balonları kaldırıldı (Bugün 2, Vücut 2, İlerleme 1 balon kaldı; hepsi bir öğeyi gösteriyor). 2 cümleyi aşan 3 öneri paragrafı kısaltıldı.
- Testler: 150/150 (tests/hikaye.test.mjs: kurallar, kişisel sayılar, kapsam, eylemsiz bölge); duman testi 14/14 (yeni adım: (?) kcal → 3 kart kaydır → kapat → okundu; görev "Nasıl?" + geri tuşu; bel "nasıl ölçülür" manken görselleri; azaltılmış harekette otomatik ilerleme yok).
- Görseller: docs/tasarim/anlatim/ (her konu türünden bir kart + giriş noktaları, açık ve koyu). Referans prototip docs/anlatim/prototip.html depoya eklendi.

### Açık not — Android mipmap'leri git'te değildi (1 Aralık)
- .gitignore: `android/` → `/android/` (yalnızca kökteki Capacitor projesi). icons/f6, mevcut, t6 altındaki 45 mipmap dosyası commit edildi.
- tests/android.test.mjs: "temiz checkout" testi — android_hazirla.py'nin okuduğu her mipmap `git ls-files`'ta olmalı; kök android/ hâlâ yok sayılmalı. Mipmap'ler index'ten çıkarılınca testin düştüğü doğrulandı.

### Capacitor 8 yükseltmesi (ayrı commit, geri alınabilir)
- package.json: @capacitor/core, cli, android 7.6.11 → 8.3.7; local-notifications 7.0.7 → 8.3.1; @capacitor-mlkit/barcode-scanning 7.5.0 → 8.2.2; @capgo/capacitor-health 7.2.15 → 8.14.1 (hepsi `@capacitor/core >= 8` ister; 9.0.0 da çıkmış ama karar 8.x). package-lock yalnızca `npm install --package-lock-only --ignore-scripts` ile yenilendi (node_modules kurulmadı). CI zaten Node 22 + JDK 21 (Capacitor 8 CLI Node ≥ 22 ister).
- tests/android.test.mjs sahte projesi Capacitor 8 şablonuna göre (variables.gradle minSdk 24 / compile 36 / target 36, configChanges'ta density); android_hazirla.py değişmeden çalışıyor: minSdk 26'ya çıkarılıyor, target 36 korunuyor.
- js/saglikbag.js 7.x algılama yolu korundu (eski APK'dan yükseltmede zararsız). Gerçek derleme doğrulaması Prompt 15'teki ilk CI çalışmasında; TELEFON_TESTI'ne "saat verileri 8.x ile geliyor mu" maddesi eklendi.

### DEVİR NOTU — Code nerede kaldı (1 Aralık 00:46, bağlam temizlenmeden önce)
- Bitti ve commit edildi: V2 (9b835f1), açık not haftalık menü (b6045c2), S (34a5d72), A (03ef98b), mipmap/.gitignore (be024f5), Capacitor 8 (4344276). T2'den: 2x çekim + demo veri (c67435f), form hizası (2185524), tablet Bugün iki sütun (6b1fb2c), antrenman çizimleri (e4611e7), haftalık menü boş durumu (4461353), renk noktaları (5badb38), incelenmeyen ekranlar (b53ae99). Testler yeşil, duman 14/14.
- V2 kalıntıları: render bitti ve commit edildi ("V2 kalıntıları" commit'i); e15 omuz yumrusu gitti, doğrulamada yeni ⚠ yok. Yan görünümde eller karnı örttüğü için profil farkı sınırlı görünüyor: koordinatör gözüyle bakılsın; T2 raporuna bölüm henüz yazılmadı. Eski ayrıntı: **V2 kalıntıları** (koordinatör notu, T2'ye ekli). tools/manken/geometri.py: erkekte pazu hedefi üst sınırı 0,45 (e15 omuz yumrusu) ve `Govde._sarkma` (kilolu erkekte göbek/bel hizasında karın öne +6 cm, kasık önü −3,5 cm; kalça ölçü bandına taşmaz). Arka planda `uret.py` + yalnızca e09–e15 gövde render'ı + `paketle.py` çalışıyordu (günlükler tools/manken/cikti/v2b-*.log; 00:46'da 6/7 varyant bitmişti, tolerans uyarısı yok). Yapılacak: render bitince e09–e15 yan (-03.png) ve ön karelerine bak, docs/tasarim/vucut3d/dogrulama.md'de yeni ⚠ var mı kontrol et, `node --test`, docs/TASARIM_RAPORU.md Tur 2'ye "V2 kalıntıları" bölümü (önce = git'teki varyantlar-e-yan-koyu.png), commit (geometri.py + img/manken + docs/tasarim/vucut3d).
- T2'nin kalanı (M'den sonra): TELEFON_TESTI'ne "Geri tuşu: açık alt sayfa/tur/modal kapanıyor; Bugün'de ikinci basışta çıkıyor" ve "Klavye açılınca alan ve Kaydet görünür"; sürüm 1.9.0 (sw.js SURUM, js/surum.js, package.json/lock); duman testi; TASARIM_RAPORU Tur 2 özet tablosuna madde 3 ve 4 "Prompt V'de yapıldı" satırı; YOL_HARITASI 10c ✅; bu dosyaya T2 raporu.
- Araç notları: `node tools/tasarim-cekim.mjs once|sonra <ekran…> --cihaz telefon|tablet|tablet1180 --tema koyu|acik --durum bos|dolu` → docs/tasarim/tur2/. Ek ekranlar (daha-*, saglik-*, tarif-adim*, hareketler) yalnızca koyu temada çalışır; açık için `--tema acik` ver. Kabuk heredoc'u ters bölü ve tırnakları bozuyor: düzenleme betiklerini dosyaya yazıp çalıştır.

### A2 — Kart pencere anlatım ve ayar yönlendirmeleri (v1.8.1)
- js/hikaye.js: tam ekran yerine ortada kart pencere (kenarlardan 18 px, yükseklik en çok 540 px / %75, tablette en çok 420 px genişlik, köşe 28, açılırken hafif büyüme), arkası mevcut ekran blur(10px) + koyu perde (desteklemeyende %70 perde). Pencere dışına dokunmak ve Android geri tuşu kapatır. Çizimler 220 px'e, manken yakın çekimleri pencereye sığar.
- İki tür konu: bilgi (son karttan 4 sn sonra kapanır; son kartta uygulama içi eylem varsa kapanmaz) ve rehber (son kartta [Sonra] [Asıl eylem], kendiliğinden kapanmaz; ara kartlarda "Play Store'da aç" gibi eylemler pencereyi açık bırakır).
- js/yonlendir.js (tek yer): hcIzin (bağlı değilse önce izin isteği; Android 14+ MANAGE_HEALTH_PERMISSIONS + PACKAGE_NAME, 13 ve altı eklentinin openHealthConnectSettings'i ya da ACTION_HEALTH_CONNECT_SETTINGS; Health Connect yoksa Play Store), hcYukle, healthSync / huaweiHealth (yüklüyse aç, değilse Play Store), bildirim, alarm, kamera (APPLICATION_DETAILS_SETTINGS), pil. Web'de açıklayıcı bildirim. Uygulama öne gelince durum yeniden denetlenir; izin verildiyse "Bağlandı ✓" ve rehber bir daha önerilmez (s.rehber).
- APK: AyarAcPlugin.java (ac / yuklu / uygulamaAc / bilgi) android_hazirla.py ile yazılıp MainActivity'de kaydediliyor; manifest'e <queries> (Health Connect, Health Sync, Huawei Health). Sahte proje testi bunları denetliyor.
- Yeni rehberler: Saat verilerini bağla (4 kart; Health Sync "deneme süresi, sonra tek seferlik ücret"), Bildirim izni, Kamera izni, Bildirimler gecikiyorsa (2'şer kart). Health Connect sayfasında uzun Huawei kartı yerine rehber; "Bağlan" rehberin izin kartından açılır; başlıkta (?) rehberi açar. Hatırlatıcılarda izin kapalıyken ve izin reddedilince rehber; barkodda kamera hatasında rehber.
- Testler 161/161 (hikaye: rehber son kart yönlendirmesi, Health Sync metni; android: AyarAc + queries); duman 14/14 (pencere dışı kapanır, bilgi kendiliğinden kapanır, rehber kapanmaz ve yönlendirir). Görseller: docs/tasarim/anlatim/ (koyu/açık; rehber-saat-0/3, rehber-bildirim-1 dahil).
- Doğrulanamayan: gerçek cihazda intent'ler (Android SDK yok) → TELEFON_TESTI'nde.

### Prompt M — Enerji motoru 2.0 (1.9.0) · Code raporu

- 4 commit: `41cf2ac` calc.js entegrasyonu (Kalman T, Forbes kg enerjisi, RFM+Navy yağ oranı, Hall projeksiyonu, bekçi 0,6–1,5×), `ea76312` haftalık kontrol (±150/hafta, güvenlik sınırları, v2 göçü `profil.eskiTdee`), `48a8d93` Ölçüm'de "Navy · RFM → %" satırı + (?) yag-orani, Profil'de kontrol günü seçimi, son commit koç kuralları.
- Koç kuralları (§2.6, A2 hikâyeleri): 28–42. gün erken yanıt (≥ %2 kutlama `erken-iyi`, < %2 "kayıt doğruluğu haftası" `erken-dusuk`, bir kez); uyku 14 gecede (≥ 7 kayıt) ort. < 6,5 sa → kart + kalkış − 7,5 sa yatış, kapatınca 14 gün susar; diyet molası 12 hf **ya da** 6. haftadan sonra son 3 günde açlık 8+ (`molaOnerisi` artık `{neden, hafta}` döndürür), "Neden?" `neden-mola`, molada hedef = T (testli); aralıklı oruç kartına "Zayıflatır mı?" → `zaman-kisitli` (Liu 2022, tercih olarak).
- Karar: Kalman'a ilk 14 gün tartılarına r = 2 ölçüm gürültüsü eklendi (su dalgası); 28. gün 3.457 → 3.189 (gerçek 3.030), 42. gün 3.077, 60. gün 3.006.
- Karar: göç testinde taban, ±150 penceresini ezebilir (eski hedef 1.700 → 2.100) — güvenlik önce geldiği için doğru kabul edildi.
- Deniz profili sayıları: docs/bilim/ornek-profil.md (bugün hedef 2.120, T 3.032 formül, varış ~6 Ekim 2027; 42. günde T 3.077 ± 105 yüksek güven, varış 25 Temmuz 2027).
- §4 referansları korunuyor (BMR 2.205, TDEE 3.032, hedef 2.120, açık 910, protein 153). Testler 166/166, duman testi 15/15 (haftalık kontrol, uyku kartı, yağ oranı satırı adımı eklendi).
- Not: YOL_HARITASI 10m satırı ✅ yapıldı ama dosyadaki koordinatör eklemeleri commit'lenmedi (koordinatörün; A2'deki gibi).

### Prompt G — Görsel kimlik "Mezura" (1.11.0) · Code raporu

- 10 commit, KIMLIK.md sırasıyla: `4f8b3e3` tokenlar ve yazı tipi, `f058a1a` bileşenler, `21403c8` Bugün, `a54d8fa` Öğünler, `be56d9e` Ölçüm, `2d46308` Daha, `302705c` Kurulum, `708f30c` A2 penceresi, `7a9af1f` açık tema/tablet + T2 kalanı. Önce/sonra: `docs/tasarim/kimlik/` (telefon koyu/açık, tablet).
- **Değişen bileşenler:** `mezura()` + `mezuraTitresim()` (js/ui.js; çentikli sarı şerit, mercan hedef, %8 uzama, nötr aşım, açılış 600 ms ve ilerleme animasyonu, role=img), birincil düğme 54 px/köşe 14/mercan, ikincil (şeffaf + ince çerçeve), metin düğmesi ve bağlantılar alt çizgili metin rengi, satır eylemi 40×40, grup yüzeyi, kahraman ve satır rakamı (Archivo genişlik 66/72), sekme çubuğu sarı işaret (yan menüde solda dikey), su bardak silueti, seçili çip/seçenek metin dolgulu, rozet ve (?) nötr, alt sayfa köşe 24, A2 ilerleme şeridi sarı.
- **Kaldırılanlar:** bütün gölgeler (odak halkası hariç; işlevsel olanlar outline'a geçti: tur ışığı, kamera çerçevesi), ışık ve süs degradeleri, büyük harfli etiketler, kullanıcı metinlerindeki oklar (menü yolu "›", değer aralığı "–"), `cubuk()` kullanımları (hepsi mezura).
- **Halka kalan yerler:** yalnızca Daha > Aralıklı oruç saati (24 saatlik döngü; testte izinli). Hikâye çizimlerindeki `C.halka` görselleri çizim olarak kaldı (renkleri mezura sarısı).
- **Kontrast:** 32 çiftin hepsi AA (tablo docs/TEMA.md, `node tools/kimlik-kontrast.mjs`). Açık temada sarı şerit (1,81) ve mercan hedef (2,60) zeminden ayrışmıyordu: `--mezura-kenar #9A7400` (3,98) ve `--hedef #E0482A` (3,78) eklendi.
- **Ağırlık/hız:** yazı tipi 172 KB (Türkçe için iki alt küme de yüklenir) + CSS 5,2 KB + ui.js 3,5 KB = ham 180,9 KB, gzip'li aktarım ~174 KB (≤ 180). Font preload ilk çizimi 300 → 650 ms yaptığı için kaldırıldı (swap + sw önbelleği); duman ilk çizim 340–510 ms.
- **Testler:** tests/kimlik.test.mjs (gölge, linear-gradient (keskin geçişli 4 bölme izinli), uppercase, AA, font/lisans/≤180 KB, → ve emoji, mezura birimi, halka izinli yerler); duman "her ana ekranda ≤ 1 birincil düğme" (5 sekme) ve Bugün'de mezura. 174/174, duman 16/16.
- **Kararlar:** Bugün başlığı "Merhaba X" yerine ekran adı + takvim simgesi; KIMLIK'teki "A · B · C" meta kuralı yalnızca dokunduğum metinlerde uygulandı (test yok, eski metinlerde ara nokta kaldı). Yazı tipleri docs/kimlik/fontlar'dan **kopyalandı** (klasör koordinatörün, commit'lenmemiş).
- Telefonda denenecekler: TELEFON_TESTI "Kimlik Mezura (1.11.0)".

### Prompt D — Deneyim dersleri (1.12.0) · Code raporu

- Sürüm **1.12.0** (YOL_HARITASI 1.10.0 diyordu; kullanıcının sırasıyla G önce geldi ve 1.11.0'ı aldı).
- **1. Suçluluk dili:** tests/dil.test.mjs tüm dizge sabitlerinde `aştın|başarısız|kötü|ceza|yasak` (sözcük başında; "ulaştın", "kötümser" sayılmaz) arar; 14 metin yeniden yazıldı ("Fazla bir gün planı bozmaz", "Hepsi yenebilir"). Kırmızı yalnızca `.guvenlik` seçicilerinde (CSS taraması testte): tansiyon evresi ve tahlil yüksekleri; BKİ ve bel/boy amber, sil düğmesi nötr.
- **2. Kayıt hızı:** Bugün'de boş öğün satırında "Dünkü gibi" tek dokunuşla ekler (geri alınabilir). Duman testi dokunuş sayar: tekrar 1, aramayla yeni yemek 4.
- **3. Seri:** kayıt günü = öğün, su ya da tartı; haftada (Pzt–Paz) 1 otomatik dondurma; 2 gün boşlukta biter ve bir kez "Tekrar hoş geldin, kaldığın yerden" kartı. Birim testli.
- **4. Kurulum sonu:** son adımda 3 kartlık plan hikâyesi (ilk gelişte kendiliğinden): senin sayıların, ilk haftan, seni ne bekliyor (Hall modeliyle kişisel projeksiyon çizgisi ve varış ayı); düğme "Hedefime söz veriyorum".
- **5. Haftanın özeti:** haftalık kontrol hikâyesi 4 karta dönüştü (trend, en iyi gün, protein ortalaması, gelecek haftanın hedefi + odak); son kartta "Görseli paylaş": js/paylas.js 1080×1350 PNG (Mezura dili), Web Share dosya destekliyse paylaşım sayfası, değilse indirme.
- **6. Fotoğraf:** sürgü ve yüz bulanıklaştırma vardı; "Ay kolajı" eklendi (her ay bu açıdan son fotoğraf, kaydet/paylaş, bulanıklık PNG'ye de uygulanır).
- **7. Kilometre taşları:** −5/−10/−15/−20/−25 kg rozetleri somut karşılaştırmayla (iki paket un, bir kova su, üç 5 L bidon, bagaj hakkı, bir çuval un); kutlama mevcut kısa pencere.
- **8. Tek kayıt:** besin veritabanında aynı adla iki kayıt ve tekrar eden kimlik yok (test).
- Testler 180/180, duman 17/17 (kayıt hızı adımı; özet PNG ve kolaj PNG denetimi).
- **Bilinen eksik:** APK WebView'da `navigator.share` dosya desteği yoksa görsel indirilir; Capacitor Share eklentisi eklenmedi (telefonda denenecek).

### SIRADA 1–3 (1.12.1) · Code raporu

- **1. Hesap verme ortağı** (varsayılan kapalı): Daha > "Hesap verme ortağı" (aç/kapat, isteğe bağlı ad). Açıkken Haftanın özeti hikâyesinin son kartı "Ortağına gönder" / "<ad> ile paylaş": özet görseli + metin (yalnızca kilo trendi, kayıt günü x/7, başlangıçtan bel değişimi; yemek ve kalori yok, testli). Dosya paylaşımı varsa Android paylaşım sayfası (WhatsApp seçilir), yoksa metin paylaşımı, o da yoksa wa.me bağlantısı. Gönderen hep kullanıcı.
- **2. Uyku apnesi sorusu:** boyun ≥ 43 (E) / ≥ 41 (K) ve BKİ ≥ 30 ise Ölçüm > Sağlık'ta tek seferlik "Horluyor musun ya da gündüz çok uykulu musun?"; evetse kapatılabilir "Doktoruna danış" kartı (STOP-Bang mantığı, tanı değil). Deniz profilinde (boyun 43, BKİ 34) soru çıkar. Testli.
- **3. Onay pencereleri:** `onayla()` alt sayfası; yerel confirm() kullanan 15 yerin hepsi (yalnızca istenen ikisi değil) ve 2 alert() dönüştü. Test: js/ içinde confirm/alert yok; duman yedek geri yüklemede onay sayfasından geçer.
- Karar: paylaşım metninde Türkçe ek sorunu yaşamamak için ek gerektirmeyen kalıplar ("Ayşe ile paylaş", "kayıt tuttuğum gün 6/7").
- Testler 183/183, duman 17/17.

### Prompt Q — Gece sonu kalite turu (1.12.1) · Code raporu

- **Testler:** `node --test` 183/183; `tools/tanimsiz.mjs` temiz; duman testi 17/17 (`--ekran` ile docs/ekran/ yenilendi).
- **Tıklama turu** (yeni `tools/tiklama-turu.mjs`): 5 ana ekranda görünen her düğmeye bir kez basıp açılanı kapatır, konsol hatası toplar. Koyu telefon 179, açık telefon 179 dokunuş, 0 hata; %200 yazı 179 ve tablet 179 dokunuş, 0 hata (toplam 716 dokunuş, 0 konsol hatası). İndirme, dosya seçici, güncelleme denetimi, kamera ve dış bağlantılar atlandı.
- **Deniz senaryosu** (yeni `tools/ornek-senaryo.mjs`, kurulum arayüzden): BMR 2.205, harcama 3.032, hedef 2.120, protein 153 (ornek-profil.md ile tutuyor). Boyun 43 / karın 122 ile yağ Navy %34,4, RFM %33,2 → %33,8; kg enerjisi 7.884; uyku apnesi sorusu çıkıyor; 3 öğün, su ve tartı kaydı; konsol hatası 0. ornek-profil.md bu ölçülerle güncellendi.
- **Performans:** ilk yük gzip 159 KB (1.9.0) → 337 KB (1.12.1); +178 KB'ın 172'si Archivo. Duman ilk çizim (CPU 4× yavaş) ~240–305 ms → 360–555 ms (< 1.500).
- **docs/SABAH_RAPORU.md** yazıldı (telefonda 5 deneme maddesi, bilinen eksikler, Prompt 15 kararı).
- Prompt 15'te duruldu: GitHub yayını kullanıcı girişi ve onayı istiyor.

### Açık not: Birimler her sayının yanında, mezura etiket düzeltmesi (1.12.2) · Code raporu

- **Birimler:**
  - Bugün:
    - yediğin, günlük hedef ve hareket eki kcal;
    - öğün satırları kcal; adım;
    - çay, şeker ve ekmek sayaçları (bardak, küp, dilim);
    - sebze-meyve porsiyon;
    - haftanın özeti kartında "Hedefin 1.950 kcal".
  - Öğünler: haftalık menü özeti kcal.
  - İlerleme:
    - harcama ± kcal;
    - kilo dışı ilerleme satırları (cm, kez, dk, kat, delik, beden).
  - Daha: kilo / hedef kg.
  - Tarif: yağ ve tuz kaşık; haftalık menü porsiyon.
  - Birim sayıyla aynı satırda, küçük (.55em) ve soluk (`.birim`).
  - Kart pencere çizimleri: `halka` ve `sayiKart` "1.950 kcal" alınca birimi aynı satırda `tspan.hk-birim` olarak çiziyor; 15 çizim çağrısı birimli.
  - Paylaşılan görsel: "7/7 gün", "1.950 kcal" aynı satırda.
  - Bildirimlerde ölçü sayısı yok.
  - Gerçekten birimsiz olanlar açıkça `data-birimsiz` ile işaretli: bel/boy ve bel/kalça oranı, beden harfi.
- **Mezura:**
  - Etiket artık atlanmıyor. Bütün rakamlar önce soluk çiziliyor, aynısı dolu alana `clipPath` ile kırpılmış lacivert kopyayla üstten tekrar çiziliyor. 1.112 / 1.950'de 1.000 tam okunuyor (sarı kenar rakamın ortasından geçiyor).
  - Hedef çizgisine çarpan etiket çentiğin soluna alınıyor. Hedefin ötesindeki etiket yalnızca sağa sığarsa yazılıyor.
  - Hedef yazısı birimli: "hedef 1.950 kcal", "hedef 153 g". Kırpma alanı açılış ve ilerleme animasyonunu izliyor.
- **Ara nokta:** 176 "A · B" birleştirmesi virgüle çevrildi. Garip okunan 3 yer elle düzeltildi ("Nasıl yapılır? Ağrı varsa", "Bağlı değil: …").
- **Testler (kırmızı yanar):**
  - `tools/birim-tarama.mjs` duman testinde 5 ana ekranda sayı gösteren her öğeyi (kahraman, satır rakamı, ikili rakam, istatistik, mini, sayaç) tarıyor.
  - `tests/hikaye.test.mjs`: çizimlerde birimsiz büyük sayı (adım sıra numarası hariç).
  - `tests/kimlik.test.mjs`: 1.112 / 1.950 → 500, 1.000, 1.500 hem soluk hem lacivert kopyada; hedef yazısı birimli.
  - `tests/dil.test.mjs`: kullanıcı metinlerinde "·" yok.
  - Sonuç: 185/185, duman 17/17.
- **Kurallar belgede:** "Birim kuralı" `docs/TEMA.md` ve `docs/kimlik/KIMLIK.md` içinde. KIMLIK.md koordinatörün commit'lenmemiş klasöründe; madde orada da duruyor.
- **Demo verisi:** −5 kg rozeti önceden işaretlendi; ekran görüntülerinde kutlama penceresi açılmıyor.

### Prompt 15 — GitHub'a yayın (v1.12.2) · Code raporu

- Depo: https://github.com/metehanakhan/denge (herkese açık). Yayın öncesi ad belgelerden ve örnek veriden çıkarıldı (örnek profil "Deniz"); yayın geçmişi tek commit, yazar GitHub gizli e-postası. İş e-postalı eski geçmiş yalnızca yerelde (`yerel-gecmis` dalı, eski `v1.1.0` etiketi gönderilmedi).
- Git'in genel ayarındaki başka bir GitHub hesabı değiştirilmedi; bu depo için yerel olarak gh kimliği (metehanakhan) kullanılıyor.
- Pages: https://metehanakhan.github.io/denge/ (kaynak GitHub Actions; ilk iki çalıştırma Pages kapalı/yeniden çalıştırma aksaklığıyla düştü, temiz çalıştırma yeşil).
- İmza anahtarı: `tools/anahtar-olustur.ps1` şifreyi ekrana yazmadan üretti (bilgisayardaki JDK 17 bulundu); `tools/gizli-ayarla.ps1` dört Secret'ı değer göstermeden ekledi. Yedek: proje içinde `anahtar/` + `C:\Users\…\Denge-anahtar-yedek` (yerel). Şirket OneDrive'ı ve şirket sunucusuna yönlendirilmiş "Belgeler" bilerek kullanılmadı; USB/kişisel bulut yedeği kullanıcıda.
- APK: `v1.12.2` etiketi → android.yml yeşil → https://github.com/metehanakhan/denge/releases/download/v1.12.2/denge-1.12.2.apk (34,8 MB). İndirilip doğrulandı: APK imza bloğundaki sertifika anahtarın sertifikasıyla aynı.
- Uyarı (iş akışında): Node 20 eylemleri ve setup-java@v4 kullanımdan kalkıyor; şimdilik çalışıyor, ileride sürüm yükseltilmeli.

### Prompt Y1–Y3 (1.13.3) · Code raporu

- **Yayın:** v1.13.0 (Prompt R) ve v1.13.3 (Y1–Y3) etiketleri, imzalı APK'lar GitHub Releases'ta; Pages güncel.
- **Y1 veri koruma (3ea63e7):** kalıcı depolama isteği; IndexedDB aynası store.js içinde (ayrı modül olsa ilk yükleme 31 modüle çıkardı): her kayıttan sonra en fazla 2 sn'de bir, açılışta localStorage boş/bozuksa geri yükleme + bildirim, kurtarma denenene dek ayna kilitli (boş durum iyi kopyayı ezmez), "Tüm verileri sil" aynayı da siler. APK'da @capacitor/filesystem 8.1.6 ile haftalık Belgeler/Denge/denge-yedek-TARİH.json, son 4 dosya; Android ≤ 10 için izin (maxSdk 29) ve requestLegacyExternalStorage. Web'de hatırlatma 14 günde bir. Duman testi gerçek tarayıcıda localStorage silinince ve bozulunca geri getirmeyi doğruluyor (uygulama kapalıyken bozma: aynı kökende uygulama dışı sayfada).
- **Y2 sağlık güvenliği (e1dd312):** insülin seçeneği (açık ≤ %20 ve ≤ 500; haftalık ±150 yumuşatmadan sonra da uygulanıyor, demo veride 996 → 496 kcal yakalandı; Hızlı kapalı; plan özetinde ve "Nasıl hesapladık?"ta kart), böbrek (0,8 g/kg hedef kilo, doktorun değeri, protein önerileri kapalı), hızlı kayıp kartı + otomatik bir basamak yavaşlatma + geri al, aşırı kısıtlama uyarısı (ikincisinde aile hekimi önerisi, telefon numarası yok). Kırmızı yalnız .guvenlik sınıfında. Tansiyon değişmedi.
- **Y3 Kalman (169df50):** hs alanı ve aynı türden son 4 kayıtla doldurma; kalman_hafta_sonu vektörü ±1 kcal; sentetik 20 × 200 gün: sapma −47 → −15 kcal, ortalama hata 51 → 26 (koordinatörün −69 → −20 sonucuyla tutarlı). Yeterlilik kapısı: 7 günde < 4 tamamlanmış gün ya da < 3 tartı → hedef değişmez, kart bunu söylüyor.
- **Ayrıca (e628bab):** R6–R8 görüntü notu çekim zamanlamasıydı; araç içerik yüklenene dek bekliyor, duman testine içerik denetimi eklendi.
- **DUR:** 14 gün telefon testi; şablon docs/14_GUN.md. Bu sürede yalnız hata düzeltme.

### Tasarım onayı kuralı ve 1.13.3 (Code, 3 Aralık)

- **Sıra:** 1.13.3 (Y1–Y3) kullanıcının "Y3'ten sonra 1.13.3 olarak yayınla" talimatıyla 16:34'te gönderildi (etiket, APK, Pages). CLAUDE.md'deki "Tasarım onayı" kuralı commit'lenmemiş olarak diskte duruyordu ve onay/UYARI_KARTLARI.md 16:35 tarihli; ikisini yayından sonra fark ettim. Yani **canlıdaki 1.13.3, koordinatörün onaylamadığı Y1–Y3 arayüzünü içeriyor** (hızlı kayıp ve kısıtlama kartları, profilde kilitli hız ve serbest protein kutusu, insülin kartı, kontrol "kayıt az" metni, otomatik yedek satırı, geri getirme bildirimi).
- **Yayındaki hâlin görüntüleri (iki tema):** `docs/tasarim/onay/yayindaki-1.13.3/` (karşılaştırma için; onay istemiyor, UYARI_KARTLARI ile değişecek).
- **AÇIK — ONAY BEKLİYOR değil, uygulanacak:** `docs/tasarim/onay/UYARI_KARTLARI.md` (kocKarti bileşeni, dört seviye, aralık şeridi, gün noktaları, yaptık kutusu, böbrek bölmeli seçici + cetvel, kilitli hızda neden satırı, yedek "✓ Güvende", tansiyon acil kartı, tests/koc-karti.test.mjs). Kullanıcı Y3'ten sonra durmamı istediği için başlanmadı; kullanıcı onayıyla yapılacak, görüntüler `y-<yer>-<tema>.png` olarak buraya konacak ve **onaylanmadan yayın yok**.
- **Karar kullanıcıda:** 1.13.3'ün canlıda kalması mı, yoksa 1.13.0'a geri dönülmesi mi (Release ve APK silinir, Pages 1.13.0'a döner).
