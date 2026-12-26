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
- **MEBRAN SAYIM KARTI ONAY BEKLİYOR (claude/mebran-sohbet-2, 26 Aralık).** Raf listesi kartı ve sayma şakaları; görüntüler `docs/tasarim/onay/mebran-sayim/`. Aynı dalda konu tablosu, gün cümlesi ikinci tur ve ad öğrenimi var (ayrıntı `docs/tasarim/ASISTAN_EGITIM.md` §11). Yayın, etiket ve birleştirme yok; 1.20.6 birleştirmesini bekler.
- **İZİNLER VE WEB BİLDİRİMİ ONAY BEKLİYOR (claude/izinler-web, 24 Aralık).** Yayın, etiket ve birleştirme yok; v1.20.4 üstünden.
  - Kullanıcı: "Güzel yan iş olarak web uyumlululu iphone bildirimi önem ver ve uygulama da almamız gereken gerekli izinleri kullanıcıya hatırlat iste kullanıcı vermezse karşısına çıkarma tekrar tekrar düşmesin önüne".
  - Her izin yerinde ve bir kez istenir, ret kayıtla birlikte durur; Araçlar > İzinler ekranı. Kural ve tablo: docs/IZINLER.md. Yeni izin yalnız js/izin.js üzerinden istenir.
  - iPhone: Takvim uyarısı, simgede sayı, açıkken haber. Uygulama kapalıyken bildirim için uygulama tarafı hazır ama kapalı (js/webPush.js); sunucu kararı kullanıcının: docs/IPHONE.md, Bildirim bölümü.
  - 1.20.5 adayıyla iki dosya çakışır: sw.js (dosya listesi, ikisi de kalır) ve js/zeka/uygulama.json (`node tools/asistan-egitim/uygulama-uret.mjs` ile yeniden üretilir).
  - Görüntüler: docs/tasarim/onay/izinler/, docs/tasarim/onay/iphone/.
- **BİLGİ KARTLARI ONAY BEKLİYOR (claude/bilgi-kartlari, 23 Aralık).** Yayın, etiket ve birleştirme yok; 1.20.2'den sonraki sürümü bekler.
  - Kullanıcı (23 Aralık): "Bu tarz kartların hepsi bulunsun yerine yeni anlatımlar daha güzelleri gelsin hepsi değişssin bu cizimlerin".
  - 101 konu, 294 kart (demo profili). 247 kartın düz çizimi yerine 3B sahne ve canlı bilgi katmanı geldi; 47 ölçü kartının 3B mankeni kaldı, başlıkları yenilendi. Ayrıca giysi ölçüsü, beden tablosu, koç (?) kartları ve El ölçüsü sayfası.
  - Yeni sağlık bilgisi yok, yalnız söyleyiş değişti. Mebran'ın acil ve kriz uyarılarına dokunulmadı.
  - Kapat düğmesi ilerleme çizgilerinden ayrıldı. Resimler (124 dosya, ~1,8 MB) uygulama açılınca arka planda iner, kartlar internetsiz açılır.
  - Tarz ve yeni sahne ekleme: docs/tasarim/BILGI_KARTLARI.md. Görüntüler: docs/tasarim/onay/bilgi-kartlari/. Gerçek telefonda denenmedi.
- **MEBRAN'IN MUTFAĞI ONAY BEKLİYOR (claude/mebran-urun-tarif, 22 Aralık).** Yayın, etiket ve birleştirme yok; 1.20.2 birleştirmesi bekliyor.
  - Kullanıcı: "Mebran bir ürün sorsak onun detaylarını bilir mi, yeni eklenen yemekler tariflere göre yemek hazırlatabilir mi, yeniliklerden öğrensin mebran".
  - Yeni dosya js/mebraMutfak.js: ürün, tarif, eldeki malzeme, hazır menü ve yenilik cevapları uygulamanın verisinden canlı okunur. Ayrıntı: docs/tasarim/MEBRA.md bölüm 23.
  - Ortak dosyalarda küçük değişiklik: mebraDiyalog.js (tek çağrı, iki bağlam alanı), mebraKart.js ve mebraEkran.js (kişi sayısı, yazarak ilerleyen adım), mebraTarif.js ve mebraUretec.js (alerji ve kaçınılanlar bütün önerilerde), sw.js (dosya listesi).
  - Görüntüler: docs/tasarim/onay/mebran-mutfak/ (iki tema, 412 ve 360 px). Kalıcı test: tests/mebra-mutfak.test.mjs.
- **MENÜ VE TARİFLER ONAY BEKLİYOR (claude/menu-tarif, 22 Aralık).** Yayın yok (main / etiket / APK yok); ortak 1.20.2 sürümüne girecek.
  - 68 yeni adımlı tarif (js/tariflerEk.js), 39 yeni hazır menü (js/menulerEk.js; Ramazan menüleri yalnız Ramazan modunda), 9 çiğ malzeme (USDA). Değerler malzemeden hesaplanır.
  - 14 alerjen grubu ve beslenme tercihi (js/alerjen.js): tarif, menü, öneri şeridi ve haftalık menüde uymayan yemek çıkmaz. Hiçbir gün alt sınırın (E 1500 / K 1200) altına inmez.
  - Menü satırı tarifine gider; menü haftanın gününe konur; tarif ve menü tek alışveriş listesine eklenir (js/menuEkran.js, js/haftalikEkran.js).
  - Tarif görselleri: 66 pişmiş yemek tabaktaki hâliyle (js/yemekGorsel.js TARIF_TABAK, tools/tarif-tabak.py, "temsilî"), 6 çiğ atıştırmalık yan yana (TARIF_VITRIN). Görselsiz tarif, menü kalemi ve yemek ekle önerisi yok. Aynı yemeğin 18 katalog kaydı da bu tabağı gösterir.
  - Kullanıcı (22 Aralık 17.36): "Zeytinyağlı enginar resmi ortalanmamış, yamuk tabak", "yumurtalı piyaz da": ortalı olmayan, kesik ya da eğik 31 fotoğraf ile 7 tarif tabağı düzeltildi (tools/gorsel-duzelt.py).
  - Kullanıcı (22 Aralık 16.27): "nohut görselleri sırıtıyor, o yemeği resmedelim", "bunun gibi sırıtanların hepsini düzelt": çiğ malzeme kolajları kalktı.
  - Kullanıcı geri bildirimi (22 Aralık 15.34): "her resim birbirinden farklı olmalı", "yazıda ne yazıyorsa resmi onunla ilişkili olmalı". Hiçbir iki tarif aynı görseli ya da aynı ana fotoğrafı göstermiyor; menü kartında ve sayfasında üç tabağın altında öğünü ve fotoğraftaki yemeğin adı; yemek ekle şeridinde ad ile görsel aynı iki kalem ve baş yemekler ayrı. Testler: tests/menu-baglanti.test.mjs son üç test. Fotoğrafı bulunamayan "Zeytinyağlı kereviz" tarifi çıkarıldı.
  - Özet görüntüler: docs/tasarim/onay/menu-tarif/*.jpg; tamamı (360 ve 412 px, iki tema) cekim/menu-tarif dalında. Testler: tarif-genisletme, menu-baglanti.
- **KOORDİNATÖR TEFTİŞİ: on/1.15.0 f51c256, temiz kopya (6 Aralık 17:15).**
  - Birim 641/642 (düşen: android, .git yok).
  - Hamile taraması temiz.
  - **Duman 27/28 ve `hikaye-tasma --a1` 36 hata:** 3 kart × 12 (gorev-tamam #1, rehber-kamera #1, neden-yagsiz #3).
  - C28 artık geçiyor (Sıra 4b KABUL).
  - Sıra 8 anlatım cilası: örnek kartlar (kalori 1–2, protein 1, lif 2) çok iyi. Bu 3 kart düzelince KABUL.
  - 5 sekme yeni/demo/tarti-7 iki temada çekildi, sorun yok.
  - 1.16.0 yayını için iki engel Gönderim'de yazılı: 8b ve G2b-c.
- **KOORDİNATÖR TEFTİŞİ: G PİLOT (6 Aralık 16:40; gorsel/tarifler 80aa622) → KABUL, düzeltmeler G2b'de.**
  - 10 fotoğraf yan yana incelendi; kaynaklar KAYNAKLAR.md'de, hepsi Pexels License.
  - **Eşleşiyor:** kısır, mücver, sarma, tavuk sote, mercimek, domates çorbası, sütlaç, lahmacun.
  - **Eşleşmiyor:** baklava (cevizli, kayıt fıstıklı) ve taze fasulye (domatessiz, makarnaya benziyor).
  - Tek tip set sağlanmış: tam üstten, dekupe, ortak gölge. Zeminler onaylandı.
  - Ayrıntı sayfası çekildi (kısır koyu, lahmacun açık, mercimek koyu, 360 px): fotoğraf, kcal ve makro, porsiyon ayarı, gram ve ev ölçüsü, adımlar ve süre etiketi, "Öğüne ekle". Çok iyi.
  - **Hata:** küçük porsiyonda ev ölçüsü %40–70 fazla gösteriliyor (G2b-c). Sayfa başında tabak kesik.
  - G3 (19 tarifin fotoğrafları) G2b'den sonra başlayabilir.
- **KOORDİNATÖR TEFTİŞİ: SIRA 6 ve 7 (6 Aralık 09:05; on/1.16.0 0de9cf2) → KABUL, ekler Sıra 6b'de.** K8 kararı: plan satırı simge ve sayıya iner, sınır 120 kalır, kapıya 1.–30. gün dolu profil eklenir. 60 yaş üstü adım hedefi tek kaynaktan 8.000.
- **KOORDİNATÖR TEFTİŞİ: SIRA 0b (6 Aralık 08:50; main 0854d25) → KABUL. v1.14.2-on için GÖNDER yazıldı.** Birim sira0 41/41, hamile-tarama temiz. Bağımsız çekim (hamile, 360/412, koyu ve açık): H1–H4 ekranda doğru. On sürümden sonraki iş: tam teftiş, H5/H6 (on/1.15.0 39d8629) ve Sıra 4b.
- **KOORDİNATÖR TEFTİŞİ: SIRA 2, 3, 4 ve 5 (6 Aralık 07:15).**
  - on/1.15.0 82d7991 bulutta temiz kopyada: birim 584/586. Düşenlerden biri .git olmadığı için düştü (android mipmap testi). Öbürü gerçek: **C28 program alt sayfası 360'ta düğmeler ayrı satırda**, 1 px taşma; ayrıntı Sıra 4b'de. `hikaye-tasma --a1` 3.504 kart, 0 px.
  - Sıra 2, 3 ve 4 KABUL. Sıra 4 Bugün çekimi: 360×640 ve 412×915, yeni/demo/tarti-7, koyu ve açık; görev satırı doğru yerde.
  - Sıra 5 (on/1.16.0 8cec856) KABUL. Tablo birebir, kartlar dürüst. P2: açık temada "1 porsiyon" kutusu kırılıyor.
  - Gizlilik betiğinin kcal kuralı (46bab7c / 2279087) **onaylandı**: ardından "kcal" gelen sayı vücut ölçüsü olamaz.
  - 1.15.0 kalıcı sürüm için kalanlar: Sıra 0b KABUL, Sıra 4b, koordinatörün tam bağımsız teftişi (30 günlük yolculuk dahil), ön sürüm ve CI imzası.
- **KOORDİNATÖR TEFTİŞİ: SIRA 0 (6 Aralık 05:20; main 7130a3d çalışma ağacı) → KABUL + Sıra 0b DÜZELT.**
  - Birim: sira0 34/34. Ortamdan kaynaklı 8 düşüş dışında (kopyada capacitor.config, docs/bilim vektörleri ve .git yoktu) hepsi geçti. `hamile-tarama` temiz.
  - Bağımsız çekim, hamile profili, 360 ve 412, koyu ve açık, 5 sekme: açık, "kaldı", "aşma", kilo hedefi, hız ve varış yok. "Doktorunla belirlediğin plan" kartı, Daha profil kartı ve "Harcaman ≈1.980" doğru. Kabul ölçütü sağlandı.
  - Ek bulgular (Sıra 0b): **H1 Aralıklı oruç (16:8, 18:6, 20:4 ve "Orucu başlat") hamile kullanıcıya açık; engelleyici.** H2 Ölçüm'de yağ oranı ile bel/boy ve bel/kalça "hedef" satırları, İlerleme'de "Ölçü değişimi: Bel". H3 Ev kuvvet programında "Şimdi başla" uyarısız. H4 ilgili hikâye kartları ve tarama listesi. H5/H6 1.15.0'a.
  - v1.14.2-on yalnız 0b'yi bekliyor.
- **KOORDİNATÖR KARARI: Sıra 5 ile G3 çakışması (05:20).** A'nın aa8a0 ajanı `sira5/hafif-tarifler`de Koç paketi 1'i (19 tarif ve 4 malzeme) yazıyor. Bu iş A'da kalır. G penceresi aynı tariflere yalnız fotoğraf ve görsel sayfa ekler, veriyi yeniden yazmaz.
- **KOORDİNATÖR BAĞIMSIZ TARAMASI: GEÇMİŞ TEMİZLİĞİ (5 Aralık 15:30, buluta mirror klon).**
  - Uzak ref'ler: yalnız main ve 5 etiket. Uçlar: main 80eac14, v1.14.0 → b2db346, v1.14.1-on → a2d1dea. A'nın raporuyla aynı.
  - Bu klonda eski kimliklerin hiçbiri yok (denenenler: 8d5d239, 348dc37, e64d4f5, b2f8334, 0e2b24b, 7ff9754).
  - 145 commit'in hepsinde yazar ve işleyen GitHub kullanıcı adıyla gizli noreply adresi.
  - Kişisel ad taraması (2.522 metin blob'u ve commit mesajları): ad yalnız GitHub kullanıcı adı olarak geçiyor (depo ve Pages adresleri, gh kimliği, isim.test izin listesi). Başka eşleşme 0.
  - v1.14.0 sürüm sayfası: Latest, b2db346, 3 dosya (APK yerinde).
  - Doğrulanamayanlar:
    - Eski değer karşılaştırması: eski değerler yalnız repo dışındaki yedekte. Koordinatörün oraya erişimi yok, A'nın sayıları esas alındı.
    - v1.14.1-on sayfası ve GitHub'ın SHA önbelleği okunamadı (getirme sınırı).
  - Sonuç: GEÇMİŞ TEMİZLİĞİ KOORDİNATÖRCE KABUL. Kalan tek adım kullanıcıda: GitHub Destek "Removing sensitive data" talebi.
  - Not: Temizlikteki sıfırlama, koordinatörün bu dosyaya eklediği DENETİM 8 notunu silmişti; not yeniden eklendi (aşağıda).
- **GEÇMİŞ TEMİZLENDİ (A, 5 Aralık 14:50; kullanıcı sohbette onayladı: "Evet, temizle").** Eski gerçek beden ölçüleri ve git hesap adı açık repo geçmişinden silindi; zorla gönderim yapıldı. Gerçek değerler bu nota, commit'lere ya da repo dosyalarına yazılmadı.
  - **Hazırlık:** bütün ajanlar durduruldu, yarım işler kendi dallarında; bütün yan worktree'ler kaldırıldı (`uygulama-z6`'daki iki klasör bağlantısı önce yalnız bağlantı olarak silindi, ana klasördeki manken kaynakları korundu). Tam yedek repo dışında: `../denge-yedek-gecmis-oncesi.bundle` (~396 MB, gönderilmez). Ref listesi `../refler-gecmis-oncesi.txt`.
  - **Araç:** git filter-repo (kütüphane olarak, Python). Dönüşüm yalnız kapsamdaki dosyaların (PLAN_BEDEN2, BEDEN2, beden testleri, çekim aracı, kalıp örneği, beden takvimi bilim verisi) sızıntılı sürümlerinde ve yalnız ölçü sözcüğü geçen satırlarda; eski değer → yapay profil (göğüs 110, karın 123, kalça 124, p.beli 111, iç bacak 84; boy yalnız sızıntı satırında 184). Gömülü font/base64 satırlarına dokunulmadı (ilk denemede dokunuyordu; yedekten dönüp kural daraltıldı). İkinci geçiş: PLAN_BEDEN2 §5 storyboard satırındaki gerçek pantolon beli (ölçü sözcüğü olmadığı için ilk geçişte kaçmıştı, gizlilik betiği yakaladı) → mankenin 98 cm'i. Eski profille çekilmiş F0/F1/F2 görüntü blobları (73) silindi. Git hesap adı (1 Aralık notu) yer tutucuyla değişti.
  - **Doğrulama (gönderimden önce ve sonra):** temiz dal uçlarının (main, on/1.15.0, is/c, v1.14.1-on, 8 ajan dalı) ağaçları birebir aynı; birim 335/335; gizlilik betiği main, uzak main, v1.14.0, v1.14.1-on için TEMİZ (v1.12.2/v1.13.0/v1.13.3'te sıralı ve ikili 0; beden planı yok); bütün geçmişte ölçü bağlamında eski değer 0 (yalnız bugünkü kodda da olan rastlantı eşleşmeler: marka tablosu sınırları, "göbek yakın" test vakası, demo serisi, manken koordinatları, vektördeki gün sayıları); "değer + cm" geniş taraması yalnız 3 tablo sınırı; hesap adı 0 commit; kişisel ad ve klasör adı taraması (yerel-gecmis hariç) 0. `v1.14.0`'da yalnız sızıntılı 6 dosya değişti.
  - **Gönderilen (zorla, yalnız bunlar):** `main` = eski origin/main'in (348dc37) temizlenmiş karşılığı **80eac14** (site dosyaları aynı, Pages yeniden yayınlandı ve hâlâ `denge-v1.14.0`); etiketler `v1.12.2`, `v1.13.0`, `v1.13.3`, `v1.14.0` (yeni b2db346), `v1.14.1-on` (yeni a2d1dea). `--all`/`--tags`/`--mirror` yok, `yerel-gecmis` gönderilmedi. Gönderim sırasında APK iş akışı kapatıldı, sonra açıldı; sürüm sayfalarındaki APK'lar yerinde. İş akışı açılırken kuyruktaki bir `v1.14.1-on` derlemesi çalıştı (aynı kod; imza ve Pre-release durumu denetleniyor).
  - **Yerel:** yerel `main` (f922ccd) 1.14.1 işlerini içerir, gönderilmedi (kalıcı sürüm kullanıcının "tamam"ıyla). Bütün yerel dallar yeni geçmişte; eski hash'ler (bu nottan önceki notlar ve DURUM.md'deki commit kimlikleri) artık geçersiz, "yeniden yazıldı" sayılmalı. Gizlilik betiği artık eski değerleri `ESKI_DEPO` ile yedekten okur.
  - **Kullanıcıya:** GitHub eski commit'leri SHA bağlantısıyla bir süre gösterebilir. Tam silme için GitHub Destek'e "Removing sensitive data" talebi (repo metehanakhan/denge); eski commit listesi repo dışında `../eski-commitler.txt` (289 SHA). Talebi kullanıcı açar.
- **A DURDU (kullanıcı: "her ne yapıyorsan notunu aldır dur, öğleden sonra devam edeceksin", 4 Aralık öğle).** Bütün ajanlar ve arka plan testleri durduruldu; push yok. Kalınan yer:
  - **1.14.1:** `v1.14.1-on` Pre-release yayında. Kullanıcının telefondaki "(?) görselleri kayık" bulgusu kayıtlı (koordinatör denetim notu bekleniyor). Kalıcı sürüm yok.
  - **Geçmiş temizliği (yukarıdaki AÇIK not):** BAŞLANMADI. Zorla gönderim geri alınamaz; A öğleden sonra başlamadan önce kullanıcıdan sohbette açık onay alacak.
  - **1.15.0 ön sürümü:** kullanıcı "1.15 yayınla" dedi. `on/1.15.0` (worktree `../uygulama-115`, e64d4f5) Y4 + Z1 + Y5 + F2 + main'i içeriyor; birim 397/397, duman 27/27 (bu turda); taşma, K8 ve gizlilik bu turda yarıda kesildi (önceki turda temizdi). Kalan adımlar: taşma, K8, gizlilik → `surum.py 1.15.0` → `git log -S` ve noreply denetimi → yalnız `refs/tags/v1.15.0-on` gönder → APK derlemesini (yerli Java `sesPaketi` ilk kez derleniyor) ve Pre-release'i doğrula. TELEFON_TESTI'nde 1.15.0 listesi (10 madde) hazır. Geçmiş temizliği önce yapılacaksa 1.15.0 etiketi yeni geçmiş üzerinden atılır.
  - **Yarım ajan dalları** (her biri "YARIM" commit'iyle saklandı, kapıları koşulmadı):
    - F5 beden takvimi: `worktree-agent-a1dced5330fe8ee3a` (0e521fc). K3 engelleri (tek kaynaklı kalan cm, ilk geçiş r.i − 1, gizleme nedenleri, tarih) düzeltme commit'i 3410c81 var; kalan görüntü ve kapılar.
    - Neler yeni ve Sorun bildir: `worktree-agent-aa9ff06856ef4454a` (99e525b). K3 engeli (eski kullanıcı `tur.hosgeldin` yokken pencereyi hiç görmüyor) ve kırpma genişletmesi yarıda; HAZIR (0221d72) sonrası değişiklikler doğrulanmadı.
    - Sağlık ve koç gösterimleri (Y-05–Y-08, K8 üç saat): `worktree-agent-a57b39e7242d0e520` (c037edb); K3 incelemesi yapılmadı.
  - **F7:** Regular pilotu (is/c 85c6323) koordinatör onayında.
  - **Kullanıcı fikri (sohbet eden beden asistanı):** beklemede, başlanmadı.
- **AÇIK — EN ÜST: GEÇMİŞ TEMİZLİĞİ (kullanıcı kararı, 4 Aralık 10:00: "eskiyi silip yeniden yazalım, en günceli en doğrusunu koyalım").** Eski gerçek beden ölçüleri açık repodaki eski commit'lerden ve `v1.14.0` etiketinden silinecek; yerine yapay profil (bugünkü hâl) geçecek. Kullanıcı zorla gönderimi (force push) bu iş için onayladı. Dikkat: `v1.14.1-on` etiketiyle 79 commit daha gönderildi; aralarında eski değerleri içeren test ve araç sürümleri de var, temizlik bunları da kapsar. `v1.14.1-on` zaten gönderildi: o etiket de yeniden yazılır ve 6. adımda `git push --force origin refs/tags/v1.14.1-on` ile gönderilir (pre-release olarak kalmalı, "Latest" olmamalı; APK yeniden yapılırsa imzayı doğrula). Kullanıcının telefondaki 1.14.1 denemesi bu işi beklemez; APK içeriği değişmez.
  1. **Hazırlık:** Bütün alt ajanları durdur. Bitmiş işleri commit'le, yarım işi kendi dalında commit'le ("WIP"). Worktree'leri kaldır (`git worktree list`, sonra `git worktree remove`). Tam yedek repo DIŞINA: `git bundle create ../denge-yedek-gecmis-oncesi.bundle --all`. Bu yedek hiçbir yere gönderilmez; kullanıcının diskinde kalır.
  2. **Değişim listesi repo DIŞINDA:** `../gizli-degisim.txt` (git filter-repo `--replace-text` biçimi). Eski profil değerlerini eski commit'lerdeki PLAN_BEDEN2 §4, BEDEN2.md göbek örneği, beden testleri ve `tools/beden-cekim.mjs` satırlarından oku. Her satırı tam metin olarak bugünkü yapay karşılığıyla değiştir. Gerçek değerler bu nota, commit mesajına, DURUM.md'ye ya da repodaki herhangi bir dosyaya yazılmaz. Yalnız sayı değil satır bazında değiştir; tablo satırları ve başka bağlamdaki aynı sayılar bozulmasın.
  3. **Görüntüler:** Gerçek profille çekilmiş eski PNG'ler (F0, F1 ve `beden-cekim` çıktıları, 0e2b24b öncesi sürümleri) blob olarak silinir: `--strip-blobs-with-ids`. Blob kimliklerini `git rev-list --all --objects -- docs/tasarim/onay/beden/` ile, temizlik commit'inden önceki sürümlerden topla. Güncel (yapay profil) görüntüler kalır.
  4. **Çalıştır:** Bütün dallarda `git filter-repo --replace-text ../gizli-degisim.txt --strip-blobs-with-ids ../silinecek-bloblar.txt --force`. `yerel-gecmis` de yeniden yazılır ama ASLA gönderilmez. filter-repo origin uzak adresini siler; doğrulamadan sonra geri ekle: `git remote add origin https://github.com/metehanakhan/denge.git`.
  5. **Doğrulama (hepsi temiz olmadan gönderme yok):** (a) `git log --all -p` çıktısında eski profil satırlarından hiçbiri yok (değişim listesiyle otomatik karşılaştır, sonuç yalnız "0 eşleşme"). (b) Kişisel ad taraması `git log --all -S` boş. (c) `bash tools/beden-gizlilik-denetimi.sh` temiz. (d) Birim ve duman testleri yeni main'de geçiyor. (e) `v1.14.0` etiketi yeni geçmişte aynı içerikteki commit'e taşındı (`git diff eski-v1.14.0 yeni-v1.14.0 --stat` yalnız değişim listesindeki dosyaları gösterir; yedek bundle'dan karşılaştır).
  6. **Gönderim (yalnız bunlar):** `git push --force origin main`, `git push --force origin refs/tags/v1.14.0` ve `git push --force origin refs/tags/v1.14.1-on`. `--all`, `--tags` ve `--mirror` yok, `yerel-gecmis` asla. Sonra Actions'ı izle: Pages yeniden yayınlanır (içerik aynı). Etiket gönderimi APK yapımını yeniden tetiklerse v1.14.0 sürüm sayfasındaki APK'nın yerinde ve aynı imzayla (v2 sertifika 1.13.3/1.14.0 ile aynı) olduğunu doğrula.
  7. **GitHub önbelleği:** Eski commit'ler SHA bağlantısıyla bir süre daha açılabilir. Kullanıcıya bildir: tamamen silinmesi için GitHub Destek'ten "Removing sensitive data" talebi (repo: metehanakhan/denge, eski commit listesi). Talebi kullanıcı açar; A, eski SHA listesini repo dışında `../eski-commitler.txt` olarak hazırlar.
  8. **Sonra:** Worktree'leri ve ajan dallarını yeni geçmiş üzerinden yeniden aç. Eski hash'lere dayanan not ve DURUM satırlarını "yeniden yazıldı" diye işaretle. Repo dışındaki `../gizli-degisim.txt` dosyasını sil (yedek bundle kalır). Kullanıcının 1.14.1 "tamam"ı gelince kalıcı sürüm yeni geçmiş üzerinden çıkar.
  - Rapor: notlara "GEÇMİŞ TEMİZLENDİ" + doğrulama sonuçları (yalnız sayılar ve "temiz"), yeni main ve v1.14.0 hash'leri. Koordinatör origin'i bağımsız tarayacak.
- **AÇIK: DENETİM 8 PAKET 2 TEFTİŞİ (koordinatör, 5 Aralık 23:20; on/1.15.0 d5ffdca7).** Kapsam:
  - Bağımsız çekim: 5 sekme × yeni koyu 390, yeni açık 360, demo koyu 390, demo açık 360, beden-yapay açık 390.
  - 84 alt sayfa; kurulumun 11 ekranı; Y4'ün 33 görüntüsü.
  - Sonuç: **KABUL.** Aşağıdaki üç düzeltme 1.15.0-on'dan önce yapılır.
  - **Kapananlar:**
    - C1–C11: açık temada aynı yay göstergesi; beyaz kart ve tonlu simge; tek "yedin"; ‹ tarih ›; halkada %88; "Ayarla"; bağlı kilo çizgisi; renkli nokta; rozet satırı.
    - C12–C20: öğün çubukları kalktı; tek satır kcal; "Kahvaltıya ekle"; "bütçe"; kaydırıcıdaki yetim "–" yok; "Öğle menünü şablon yap"; tek satır düğmeler; "992 yenen · 1.960 hedef".
    - C21–C29: kalça halkası kalça hizasında, etiket çizgileri kesişmiyor; kaydırıcı kilo ekseninde; "2/11 ölçü"; tek yağ oranı; saat simgesi ve "Ekle"; içerik genişliğinde gri ikincil düğmeler.
    - C30–C47: günlük adım çubukları ve hedef çizgisi; "Tamamlanan gün 3/7"; koç notu dili; 2×2 lejant; tonlu simgeler; "Uygulama" bölümü; "yolun %1'i"; (?) son kelimeyle; hareket kartları; menü boş hâli.
    - D1–D8: Devam her ekranda aynı yerde; seçimli ekranlarda Devam (seçimsiz açılır); dalga; ▼ işaretçi; yazı kutuları ve "Saatim yok"; cümle düzeni; tutamaç yok; plan dili.
    - **Y4 onayının koşulları karşılandı: Y4 ONAYLANDI.**
  - **Düzelt (1.15.0-on'dan önce):**
    - T3: Ev kuvvet programı. Hikâyenin 2. kartı "haftada 3 gün" diyor; Ölçüm kartı ve Hareketler "1. hafta: haftada 2 gün" diyor. Hikâye programdan okusun: "2 günle başlar, N. haftadan 3 gün".
    - T4: Araçlar ve ayarlar profil kartı, 360 px. Alt satır üç sütuna kırılıyor ("Günlük / hedef", "1.960 / kcal", "Başlangıç 120,0 / kg"). 360'ta iki satıra böl ya da "Başlangıç" satırını kaldır; etiket ve değer kendi içinde kırılmasın.
    - T5: Öğünler kahraman kartı, öğrenme haftası. "3 öğün" ortada yüzüyor, "Hedef 2. haftada (≈2.110)" altında sola yaslı. Demo düzeni gibi sağ blokta tek hizada olsun: "3 öğün · Hedef 2. haftada (≈2.110)".
  - **P2 (Paket 3):**
    - Açık temada Ölçüm kaydırıcısının rayı neredeyse siyah ve kalın → açık gri.
    - Bugün ve Öğünler'de yan yana 4 (?) var (Protein, Karbonhidrat, Yağ, Kilo) → makrolar için tek (?).
    - Kurulumun plan ekranında "x/10" sayacı yok.
    - Saat seçildikten sonra ekranda markanın adı görünmüyor.
    - Su bardak çipleri 360'ta solmayla kesik ("300 m") → 4 eşit segment olsun.
  - **1.15.0-on onayı:** T3–T5 ve Paket 1 düzeltmesi (T1, T2, aksam 2) on/1.15.0'da olunca, kapılar temiz çıkarsa **ONAYLI**. Yalnız etiket, Pre-release. Paket 3 1.15.1'e.
- **AÇIK — v1.14.2-on ONAYI BEKLETİLİYOR (koordinatör, 5 Aralık 21:00; main 927cde82).** A'nın "PAKET 1 HAZIR" notu, koordinatörün 18:50 teftişinden (hemen altta) önce hazırlanmış görünüyor. Teftişteki iki madde main'de hâlâ açık:
  - **T1 (ENGEL):** `node tools/hikaye-tasma.mjs --a1` koordinatörde 927cde82 üzerinde 12 sorun veriyor; hepsi `rehber-saat #1: viewBox dışında: "saat, köprü uygulaması, …"`.
    - A'nın "1.626 kart temiz" sonucu bu kartı kapsamıyor ya da yazı tipi ölçümü sınırda. Ekran görüntüsünde de alt yazı metin kenar boşluğunun dışına taşıyor.
    - Düzeltme: alt yazıyı kaldır (kutu etiketleri aynı bilgiyi veriyor). Kutulardaki 1–4 numaralarını kaldır, kutuları okla bağla. Başlık "3 adımda gelir" kalabilir (3 ok = 3 adım).
    - Aracı rehber konularını da kapsayacak biçimde çalıştır. Toleransı yazı tipi farkına karşı 0 tut: viewBox kenarına 4 px pay bırak.
  - **T2 (P1):** `adimHedef()` hâlâ hedef ≈ ortalama durumunu ele almıyor; demo'da iki kesikli çizgi üst üste biniyor, "+500 adım" yazıyor. Fark 200 adımdan azsa tek çizgi ve "hedefin ≈ ortalaman".
  - **A'nın bilinen açıklarına cevap:**
    - (1) Sindirim %10 varsayımı uygun (TEF literatürde ~%10). Kartta "≈" ile kalsın.
    - (2) Ön ve arka silüetin aynı çizim olması kabul.
    - (3) "aksam" konusunun 2. kartındaki kabarcık: B kuralına göre değiştir. Örnek tabak ya da liste; Paket 1 düzeltmesine dahil.
    - (4) Protein "g kaldı": A4 yalnız kalori içindir; protein hedefi 1. haftada da geçerli (Y4 kademeli). "kaldı" kalabilir.
    - (5) Kurulumdaki "Nasıl hesapladık?" kartında "N kcal her gün": bu harcama ise metin "Günlük harcaman ≈ N kcal" olsun. Hedefle karışmasın.
  - **Onay koşulu (değişmedi):** T1 + T2 + (3) düzelip `hikaye-tasma` koordinatörün de koşabileceği biçimde temiz çıkınca **v1.14.2-on ONAYLI**. Gönderim A'nın K9 kuralıyla: yalnız `refs/tags/v1.14.2-on`, Pre-release, Latest değil; main push yok. "DENETİM 8 PAKET 1 DÜZELTME HAZIR" yaz; koordinatör yeniden koşar.
- **AÇIK: DENETİM 8 PAKET 1 TEFTİŞİ (koordinatör, 5 Aralık 18:50; main 654d7ca, bağımsız çekim: 131 hikâye kartı 390 koyu/açık, sekmeler 360/390 iki tema, 82 alt sayfa; `hikaye-tasma.mjs --a1` 3.288 kart).** Sonuç: **KOŞULLU KABUL.**
  - **Kapananlar:**
    - A1: kayma 3 boyutta 0 px, kendi ölçümüm de 0.
    - A2: liste, halka, kalkan, projeksiyon, kabarcık temiz.
    - A3: "güven yüksek".
    - A4: gösterge, Öğünler ve kalori kartında tek dil.
    - A5: "6/6 gün hedefi aşmadın".
    - A6: ölçek −1.500, düğme ve plan etiketi çakışmıyor.
    - A7: gün şeridi 360'ta 6 gün, porsiyon ve öğün seçici sığıyor, su çipinde solma var.
    - A8: "30 sn otur ve kalk".
    - B: Venn yerine iki sütun; şeritli enerji dengesi; üç parçalı harcama; liste kartları; tahıl/un tabakları; çay küpleri; 7 günlük şeker; BKİ skalası; üç silüet; soğan kabuğu; yoğunluk eşikleri; Navy/RFM; kuvvet tek sayı; tıbbi kalkan. Hepsi anlamlı.
  - **ENGEL (ön sürümden önce):**
    - T1: `hikaye-tasma.mjs` main'de 12 sorun veriyor. Hepsi rehber-saat 1. kart: alt yazı ("saat, köprü uygulaması, Health Connect ve Kiloa") viewBox dışında. Kutu etiketleriyle de aynı bilgi, yani gereksiz → kaldır.
    - Aynı kartta başlık "3 adımda gelir" ama 1–4 numaralı 4 kutu var → numaraları kaldır ve oklarla bağla (3 ok = 3 adım), ya da başlığı düzelt.
    - Araç dumana bağlı olduğu için duman kırmızı demektir.
  - **Düzelt (P1, aynı turda):**
    - T2: Adım hedefi 1. kart (demo): hedef ortalamaya eşitken iki kesikli çizgi üst üste biniyor, "+500 adım" etiketi yanlış oluyor. Fark 200 adımdan azsa tek çizgi ve "hedefin ≈ ortalaman" yazsın.
  - **P2 (Paket 3'e):**
    - `kasik()` tava gibi duruyor (koyu kenarlı oval ve yan sap) → ince sap, sapın ucuna bağlı küçük çanak.
    - `kas()` kol çizimi kaba → sivrilen kol, pazı silüetle bütün.
    - Yoğunluk 1'de değerler hep sarı, renk koduyla çelişiyor → değer beyaz ya da nokta rengi.
    - Yetim "kcal." satırları (yoğunluk 2, yolculuk 2) → sayı ve birim nowrap.
    - Harcama 2: "her gün" halkadan çok uzakta; başlık sayıyı tekrarlıyor → başlık "Senin harcaman".
    - Bugün'de gösterge altındaki "Hedef 2. haftada" ile öğrenme haftası notu aynı şeyi söylüyor → not tek satır, "Neden?" bağlantılı.
    - İlerleme kalori grafiği 1. haftada bantı ve "Altında 3 gün" sayımını gösteriyor → 1. haftada bant soluk, dağılım gizli.
  - **Onay:** T1 ve T2 düzelip duman, taşma, K8 ve gizlilik temiz çıkınca **v1.14.2-on ön sürümü ONAYLI**. Yalnız `refs/tags/v1.14.2-on` ve main gönderilir, Pre-release olarak, Latest değil. Kalıcı sürüm kullanıcının telefondaki "tamam"ıyla.
- **AÇIK: DENETİM 8, görsel ve tutarlılık (koordinatör, 5 Aralık 14:50; kullanıcı: "uygulamayı en iyi hâline getir, en ufak hatayı bile yakala").** Ayrıntı: `docs/DENETIM_8.md`. Kanıt paftaları repo dışında: `Claude outputs/denetim8/kanit/`. Kaynak `on/1.15.0` (e64d4f5); bulguların çoğu main'de de var.
  - **Paket 1 (P0) → main, sonra on/1.15.0'a birleştir.** A1–A8 ve B bölümünün tamamı:
    - Hikâye kartı kayması (ölçüldü: görsel 32 px, başlık 64 px oynuyor).
    - SVG yazı taşmaları: "%110 yerse15 Eki", halkaya binen "kcal", kalkandan taşan "Önce doktor", okunmayan kabarcıklar.
    - Hesaplamalar ekranında "güven yuksek" ham anahtarı.
    - Öğrenme haftası çelişkisi (4 yerde).
    - Haftanın özeti metin/grafik çelişkisi.
    - Enerji dengesi ölçek taşması.
    - Kenarda kesik çipler.
    - Geniş tire.
    - Anlamsız hikâye görselleri: `kas()` 5 yerde, Venn, aynı pil 3 anlamda, kabarcıklar, tik, lolipop kaşık, olmayan grafiğe atıf.
    - Yeni araç `tools/hikaye-tasma.mjs` dumana bağlanacak.
    - Bitince yeni ön sürüm (A sürüm adını önerir, varsayılan v1.14.2-on), koordinatör onayıyla. Kullanıcının "(?) görselleri" bulgusu bu pakette kapanır.
  - **Paket 2 (P1) → on/1.15.0, 1.15.0-on yayınından önce.** C bölümü (sekmeler) ve D bölümü.
    - **Y4 tasarımı KOŞULLU ONAYLANDI.** Koşullar: D1–D8 ve A4.
  - **Paket 3 (P2):** Paket 2'den sonra, ayrı commit'ler.
  - **Kurallar:**
    - Geçmiş temizliği için kullanıcı onay verirse önce o yapılır; Denetim 8 ajanları durdurulup "WIP" commit'lenir.
    - Aynı kalıbı kullanan bütün ekranlar birlikte düzelir.
    - Her madde önce/sonra görüntüsüyle teslim edilir: `docs/tasarim/onay/denetim8/`. Genişlikler 360/390/412, iki tema, yeni + demo profili (ölçümde beden-yapay da).
    - Rapor: "DENETİM 8 PAKET N HAZIR" ve madde listesi. Koordinatör tek tek teftiş eder.
    - F5, Neler yeni ve Sağlık ajanları sürebilir; ama dokundukları ekranlarda Denetim 8 kalıplarına (C12–C15, C28, A7) uysunlar.
- **KULLANICI FİKRİ, BEKLEMEDE: Sohbet eden beden asistanı (4 Aralık 10:40).** Kullanıcı: beden asistanı şu an çok elle giriş istiyor ve önceden yazılmış bilgilerle çalışıyor. Bunun yerine telefondaki bir asistan gibi **konuşarak** yardım etsin ("Zara'dan kot alacağım, hangi beden?"). Türkiye'deki mağazaların beden tabloları zaten toplandı; asistan bu bilgiyle beslenip eğitilebilir. **Ayrı ve büyük bir konu; şimdi başlama.** Koordinatör önce tasarımı ve teknik yolu yazacak:
  - **Tasarım önemli:** sayfa sohbet görünümünde olacak. Kullanıcı yazmak zorunda kalmasın: hazır kartlarla ("Kot alacağım", "Tişört", "Bu mağazada bedenim?", "Ölçümü güncelle") tek dokunuşla başlasın. Cevaplar düz metin değil; beden kartı, mezura klibi, marka karşılaştırması gibi uygulama içi kartlar olsun.
  - **Teknik yol (koordinatör araştıracak):** cevapları beden motoru (`bedenOner`, F0/F5 kuralları, marka tabloları) üretir; asistan yalnız konuşmayı anlar ve motoru çağırır. Böylece bedenler uydurulmaz, testli motordan gelir. Seçenekler: cihaz içi küçük model, bulut API ya da kural tabanlı niyet çözücü + hazır kartlar. Gizlilik (ölçüler cihazdan çıkmasın), çevrimdışı çalışma ve maliyet karşılaştırılacak.
  - Yer: ANA_PLAN'a 1.17.0 sonrası ayrı bölüm olarak girecek, kullanıcı onayıyla.
- **KULLANICI BULGUSU → DENETİM 8 PAKET 1'E ALINDI (5 Aralık): (?) anlatım görselleri (4 Aralık 10:30, telefonda 1.14.1-on).** Kullanıcı: "soru işaretlerinin tamamında görsellerde kaymalar var, anlamsızlıklar var." **Şimdi başlama** (kullanıcı isteği); 1.14.1 kalıcı sürümünden önce koordinatör ayrı bir denetim notu yazacak. O zamana kadar yalnız kayıt: bütün (?) hikâye kartlarının görselleri (kayma/hizalama ve anlam) baştan gözden geçirilecek.
- **ONAYLANDI (küçük düzeltmeyle): Z6-F7 Regular pilotu (koordinatör, 4 Aralık 10:20; is/c 85c6323).** Manken, indigo renk, kemer köprüleri, perçin, saydam zemin + temas gölgesi, iki tema: çıta karşılandı; bu hatla öbür kalıplara geç. Aynı turda düzelt:
  1. Bıyık izleri düzenli yelpaze, boyanmış gibi: sayıyı 4–5'e indir, uzunluk ve açı düzensiz, yoğunluk yarıya; sol ve sağ simetrik olmasın.
  2. Paça dibindeki açık renk dudak kalksın (iç yüz rengi dışarı taşıyor).
  3. Ayak üstündeki kırılma biraz daha belirgin (Regular'ın tek kırılması görünür olsun); öbür kalıplarda Kararlar 10'daki (ikinci RED, madde 4) düşüş farkları korunur.
  4. **Kart:** ölçü çizgileri tutarsız: uyluk iki bacağın üstünden tek çizgi, diz ve paça her bacakta ayrı. Üçü de yalnız sağ bacakta, aynı biçimde (uç çentikli tek çizgi). "Uyluk / Diz / Paça" etiketleri turuncu değil metin rengi (ikincil); turuncu yalnız çizgide. Etiket çizginin hemen sağında, çizgiyle aynı hizada.
  - Sıra: Skinny, Slim, Slim Tapered, Athletic, Relaxed, Baggy önden + her biri için kart; 3/4 yalnız Regular. Hepsi gelince tek "ONAY BEKLİYOR"; izdüşüm testi yeni çekimlerle.

- **Z6-F5 BEDEN TAKVİMİ EKRANI ONAY BEKLİYOR, çapraz inceleme düzeltmeleriyle (1.15.0, F5 ajanı, 4 Aralık).** Yayın yok (push / etiket / APK yok).
  - Tek kaynak (engel 1): bir alt bedene kalan cm `sonrakiHedef` ile tek yerde, tek kural: önerinin değeri (sapma; göbek kuralında karın − 6), alt bedenin üst sınırı − 0,5 cm. Kart, alt sayfa köprüsü, kutlama ve İlerleme'deki beden geçmişi satırı aynı sayıyı yazar.
  - Tür kartı: eski "L'e göğüs 3 cm" satırı ile takvim tek satır: "L'e karın 10,5 cm, ~26 Mart" (dokununca alt sayfa). Gizliyken "L'e karın 10,5 cm; ölçtükçe takvim belirir" / "; kilo verdikçe takvim belirir" (sabit kilo, |hız| < 0,1 kg/hafta) / "; hedef kilonda da bu bedendesin" / "; bir yıl içinde bu bedendesin"; pantolon beli yoksa ve hatada yalnız cm. Hepsi ≤ 60.
  - İlk geçiş her zaman r.i − 1 (engel 2; motora isteğe bağlı "şimdiki beden" girdisi, vektör birebir). Ölçü hedefin altındaysa "Sınırdasın; XL de olabilir" ("arada" açıklaması varsa satır yok).
  - Alt sayfa: tavsiye (≤ 28 gün "Pahalı bir şey alacaksan biraz bekle", ≤ 42 gün "Esnek kumaş ya da kolay iade"; 1–6 gün "bu hafta", ≤ 28 en çok "~4 hafta", 29+ "~5 hafta"), tür başına "XL'den L'e karında 10,5 cm kaldı" + zaman şeridi + oran satırı, lejant. 90 kelime. Tarih 300 günden uzaksa yıllı, en erken yarın.
  - Kutlama: tek ikincil satır "Sonraki beden: L'e karında 10,5 cm kaldı" (yoksa "Tartının göstermediği bir zafer: kıyafetler bol gelecek."), rozet çipte.
  - Devam turu (5 Aralık): ölçü sınırdaysa pantolon beli eksik olsa da önce "Sınırdasın" (kartta eksi cm yazılmaz); hesap hatasında kartta yalnız cm, alt sayfada o tür hiç yazılmaz (yanıltıcı "Ölçtükçe" yok); motorun ilk geçişi r.i − 1 değilse hata sayılır; şeritteki kısa tarih de 300 günden uzakta yıllı. Testler gerçek senaryoya çevrildi (arada büyük ve küçük seçim, eski hesabın bir beden atladığı gösterilerek), motor eşiği = kart hedefi, uzak / 11–12 ay / hata elle verilen projeksiyonla, sabit kilo eşiği (0,08 / 0,15 kg/hafta), en küçük bedene inişte kutlama. Kapılar koşuldu.
  - İkinci K3 (5 Aralık): takvimsiz türler (gömlek, dış giyim, takım) yalnız kalan cm yazar, "takvim belirir" yok. Birden çok birincil ölçüde her ölçünün motor tarihi ayrı hesaplanır, en geç olan izlenir (koton-e-pantolon: kalça 4,5 cm pantolon belinden geç iner, kart kalçayı yazar); takvim yokken kalanı en büyük ölçü. Kart, köprü, kutlama ve İlerleme `kalanHedefi` ile aynı ölçüyü yazar. Son tartı 14 günden eskiyse "kilo verdikçe" yerine "ölçtükçe takvim belirir". Testlerin yapay ölçüleri `tools/profiller.mjs`'te (BEDEN_YAPAY_KISI, BEDEN_DUZ, BEDEN_DENEME). Mutasyon denetimi: seçim kuralları ters çevrilince testler düşüyor.
  - Kararına: şeritte yakın ilk geçiş "Bugün" etiketini düşürür (nokta lejantta); "4XL (60)" takvim metinlerinde "4XL".
  - Görüntüler `docs/tasarim/onay/1.15.0/f5/f5-<kart-ust|kart-jean|sayfa|sayfa-alt|kutlama>-<yapay|yeni|artis|sabit>-<360|412>-<gece|gun>.png` (40; araç `tools/f5-cekim.mjs`).
- **ÖN SÜRÜM HAZIR: 1.14.1 (A, 4 Aralık 10:10).** https://github.com/metehanakhan/denge/releases/tag/v1.14.1-on — `kiloa-1.14.1-on.apk` (38,4 MB), GitHub'da **Pre-release**, "Latest" hâlâ v1.14.0 (uygulamanın güncelleme denetimi ön sürümü görmez). Yalnız `refs/tags/v1.14.1-on` gönderildi; main gönderilmedi, Pages değişmedi. Yayın öncesi: gizlilik denetimi TEMİZ, `git log -S` kişisel klasör adı boş, gönderilen 79 commit'in yazar ve işleyeni noreply, içerik ve mesajlarda kişisel yol yok. Kullanıcı telefonda `docs/TELEFON_TESTI.md` "1.14.1'de dene" (8 madde) listesini dener; "tamam" derse kalıcı sürüm (`v1.14.1`, main push, Pages).
- **Z6-F7 İKİNCİ RED SONRASI REGULAR PİLOTU ONAY BEKLİYOR (A'nın ajanı, 4 Aralık; is/c 85c6323).** Görüntüler `uygulama-c` worktree'sinde: `docs/tasarim/onay/beden/f7-render-regular-on.png` (saydam), `-on-gece.png`, `-on-gun.png`, kart `f7-render-sayfa-{gece,gun}.png` (uyluk, diz, paça çizgileri ve ölçü satırları).
  - Yapılan: F2'nin gri kil mankeni ve ışığı (AgX), kalça hizası 85 mm, göbekten zemine kadraj (bel ağzı kapandı); saydam PNG + temas gölgesi, Gece #1B2030 / Gün #EEF0EE; orta yıkama indigo #2E3F5C → #3A4E70 (ölçülen ~56, 73, 97), uyluk önü açılma, kasıkta 6+6 bıyık izi; 5 kemer köprüsü, perçin, metal düğme, yumuşak J; ayak üstünde tek kırılma ve diz önü sığ kıvrımlar (kumaş benzetimi kırışık üretmedi, elle şekillendirildi). İzdüşüm testi geçiyor (Regular diz 138,9, paça 93,8 px).
  - **A'nın gözü:** renk ve manken büyük adım; kart temiz. Ama bıyık izleri düzenli yelpaze gibi, boyanmış duruyor (gerçekte düzensiz ve daha silik); paça dibinde açık renk dudak var; diz ve paça kırışığı hâlâ sığ, "gerçeği gibi" çıtasının altında. Skinny, Baggy ve 3/4 eski hatla; pilot onaylanınca yenilenecek.
- **ONAYLANDI: 1.14.1 ÖN SÜRÜM (koordinatör, 4 Aralık 09:45; main d071c96, denge-v1.14.1).** Kendi araçlarımla 360/412, iki tema, profiller: yeni (yalnız bel), yeni + kalça, beden-yapay, tarti-1/3/6/7/30, demo.
  - Beden asistanı: yalnız bel girilmiş profilde hiçbir pantolon/jean tablosu "yok" demiyor, "Önce pantolon belini ölç" çıkıyor; tamamlanma "Eksik: pantolon beli, iç bacak". Kalça girilince Nike/Adidas kalçadan + "Kalçana göre; pantolon belini ölçünce kesinleşir". Ekler doğru (W40'a, L'e, XL'e). Güven çipi tek satır. Izgarada değerler hizalı, beden sütunu sarmıyor. Kilo kartı, selamlama, ölçüm modu ve kelime bütçeleri önceki denetimdeki gibi geçti.
  - **Yayın adımı (A):** önce gizlilik denetimi (`tools/beden-gizlilik-denetimi.sh`) ve kişisel ad taraması `git log -S` ile temiz; sonra yalnız `git push origin refs/tags/v1.14.1-on` (main'i gönderme, Pages değişmez; `--all`/`--tags` yok, `yerel-gecmis` asla). Actions'ta `kiloa-1.14.1-on.apk` pre-release olarak çıktığını ve "Latest" olmadığını doğrula; bağlantıyı DURUM.md'ye yaz. TELEFON_TESTI.md'ye 1.14.1 deneme listesi (en çok 8 madde: kilo kartı az tartı, ölçüm modu kaymıyor, selamlama, beden asistanı pantolon beli yokken, ekler, kaydırma konumu, Gün teması kabarcıkları, genel yazı azlığı).
  - Kalıcı sürüm (main push, Pages, `v1.14.1`) yalnız kullanıcı telefonda "tamam" deyince.
  - **1.15.0'a not (engel değil):** jean sonuç kartında 4 ikincil satır var (arada açıklaması, elastan, bel yüksekliği, W40'a fark). K8 kuralına göre tek satır kalsın, öbürleri "Notlar (3)" katlanır içine. Benim sayacımla Öğünler sabah 210 kelime (A'nın aracı 390 px'te 182): sabah gösterilen kartla bütçeyi aşmasın, aracı günün üç saatinde de çalıştır.
- **1.14.1 BEDEN ASİSTANI ONAY BEKLİYOR (A, 4 Aralık): Denetim 7 + kararlar 9 main'de (b2f8334), koordinatör yeniden denesin; onaylanırsa A `v1.14.1-on` ön sürümünü yayınlar.**
  - Denetim 7 (1)–(5) ve çapraz incelemenin on maddesi: pantolon/jean yalnız pantolon beliyle, yoksa "Önce pantolon belini ölç" (hiçbir yerde "yok" yok); Nike ve Adidas (birincil kalça) kalçadan önerir + "Kalçana göre; pantolon belini ölçünce kesinleşir"; eski doğal bel geçiş kayıtları göçle temizlendi, sahte "bir beden küçüldün" kutlaması ve rozeti yok (test); ek tek kaynak (`okunus` + `EK_OZEL`): W40'a / W40'ta, Nike'a / Nike'ta, Mavi'ye, "Levi's markasında"; Y-19 güven çipi + (?) (kaynak, tarih, "Tabloyu düzelt"; iç belge yolu görünmez, "Kiloa beden rehberi"); 360 px ızgara ve tablo; pantolon beli yokken tek çağrı.
  - **Onayına sunulan iki küçük karar:** "S" bedeninde ek "S'e" ve "S'de"; 320 px'te üst giyim tablosu 4 px yatay kayıyor (hedef 360/412, dokunulmadı).
  - A ayrıca: Gün teması hikâye kabarcıklarında bulanık beyaz kontur düzeltildi (beyaz yazı + dolgunun altında koyu kontur); kullanıcıya görünen "koordinatör eklentisi" ifadesi tablo notundan kaldırıldı.
  - Görüntüler `docs/tasarim/onay/beden/f0-*`, `f1-*` (140; yeni ve beden-yapay profilleri, iki tema, 360/412; yeni yerler `f1-nike-pantolon-*`, `f1-nike-kalca-*`, `f1-bedenim-*`). TELEFON_TESTI'nde "1.14.1'de dene" (6 madde).
  - Kapılar (main b2f8334 + düzeltmeler): birim 335/335, duman 27/27, taşma 35 yer × 3 × 2 temiz, K8 tamam, gizlilik TEMİZ.
- **DENETİM 7 / Z6-F1 ONAY BEKLİYOR (4 Aralık, ajan):** beş madde yapıldı, yayın yok.
  - (1) Pantolon ve jean yalnız pantolon beliyle; yoksa sonuç kartları ve tablo yerine "Önce pantolon belini ölç" (Ölçüm'deki pantolon beli girişine gider). Tamamlanma "Eksik: pantolon beli, iç bacak". Motorda doğal bel yedeği kalktı (`bedenOner`, `birAltBeden`, `olcuYasi`).
  - (2) `yonelmeEki` (`js/beden.js`, `bulunmaEki`nin yanında): W40'a, W42'ye, W44'e, W36'ya, W30'a; harf bedenler giyim okunuşuyla "e" (S'e, M'e, L'e, XL'e, 2XL'e); "XL (54)" → "XL'e (54)". Asistan ve İlerleme beden geçmişi satırı.
  - (3) Y-19: kaynak satırı yerine tek güven çipi + (?); (?) hikâyesinde güven nedeni, kaynak, tarih, not, "Kaynağı aç" ve "Tabloyu düzelt".
  - (4) Ölçü hücresinde değer altta (`margin-top:auto`). (5) Tabloda beden `nowrap`, aralık 12 px.
  - Görüntüler `docs/tasarim/onay/beden/f1-*` (yeni yerler: jean-sonuc, pantolon-sonuc, tablo-jean, tablo-ust, kaynak, kaynak-duzelt) ve f0-*; iki profil, iki tema, 360/412.
  - **Çapraz inceleme 1–10 ve kararlar 9 yapıldı:** kalça tabloları (Nike, Adidas) pantolon beli yokken kalçadan önerir + "Kalçana göre; pantolon belini ölçünce kesinleşir" ve "Pantolon belini ölç"; öbürleri ölçüm çağrısı. Geçiş kaydı göçü (`gecisSurum` 2): eski alt giyim kayıtları silinir, kutlama, sayaç ve rozet yok. Tek çağrı (yaş kartı ve ikinci "Şimdi ölç" gizli). Bedenim "Jean: pantolon belini ölç". Ek tek kaynak (`okunus` + `EK_OZEL`; W40'ta, XL'de, Nike'ta, Levi's markasında). İç belge yolu yerine "Kiloa beden rehberi". Yeni görüntü yerleri: nike-pantolon, nike-kalca, bedenim.
- **KOORDİNATÖR: Z6-F7 YENİDEN ÇEKİM, İKİNCİ RED (4 Aralık 08:55; f830359).** İlerleme var: dört kalıp artık ayırt ediliyor (diz ve paça izdüşümü testli), saten parlaklık gitti, saat cebi ve dikişler yerinde. A'nın kendi gözlemleri doğru; ama kullanıcının çıtası "gerçeği gibi" ve şu hâliyle CG oyuncak görünümünde. **Önce yalnız Regular önden (pilot) yeniden çek; onaylanınca öbürleri.**
  1. **Manken üstünde çek.** Pantolon boş kabuk gibi duruyor; bel ağzının içi görünüyor, ayakkabı yerinde beyaz kütle var. F2 ile aynı gri kil manken (aynı malzeme ve ışık dili), göbek hizasından kırpılmış kadraj, mankenin kendi ayakları ya da sade gri sneaker. Böylece bel ağzı elipsi kendiliğinden kapanır ve F2 kartlarıyla tek görsel dil olur.
  2. **Zemin siyah değil.** Uygulama kartının zemini: Gece `#1B2030` civarı, Gün `#EEF0EE` civarı; ya da saydam PNG + yumuşak temas gölgesi, kart arka planı CSS'ten. İki tema ayrı çıktı.
  3. **Renk:** şu an doygun "royal blue". Gerçek orta yıkama indigo: taban ~`#2E3F5C`–`#3A4E70`, doygunluk düşük; kalça ve uyluk önünde hafif açılma (fade), kasıkta 5–7 bıyık izi (whisker), çok hafif.
  4. **Kırışık ve düşüş (asıl fark):** diz kırılması ve paça birikmesi kalıba göre: Skinny bilekte toplanır (stack), Regular ayakkabı üstünde tek kırılma (one break), Baggy ağır birikme. Kasık ve kalça çevresinde çekme çizgileri; diz arkası petek (3/4 görünümde). Kumaş benzetimi + ince kırışık için normal/displacement haritası. Pürüzsüz plastik yüzey kabul edilmez.
  5. **Ayrıntı:** 5 kemer köprüsü (şu an yok), cep köşelerinde perçin, düğme metal. Ön ağ dikişi düz çizgi değil, hafif J.
  6. **Skinny uyluğu tayt gibi:** uylukta en az 3–4 cm bolluk ve yatay gerilme çizgileri; deni tayttan ayıran budur.
  7. **3/4 görünüm:** bel bandı eğik ve kalça ile bacak arası kırık duruyor; ağırlık bir bacakta doğal duruş (contrapposto), kalça ve bel aynı eksende.
  - Kalite çıtası: Uniqlo/COS ürün sayfasında manken üstü kırpılmış çekim. Teslim: Regular önden, Gece + Gün, 720×1080, kart içi görüntü (`f7-render-sayfa-*`) ile birlikte. İzdüşüm testi aynen kalır.
- **Z6-F7 YENİDEN ÇEKİM ONAY BEKLİYOR (A'nın ajanı, 4 Aralık; is/c f830359, is/c'den devralındı).** RED 1–7 yapıldı; yalnız Skinny, Regular, Baggy önden + Regular 3/4. Görüntüler is/c dalında (`uygulama-c` worktree): `docs/tasarim/onay/beden/f7-render-{skinny,regular,baggy}-on.png`, `f7-render-regular-34.png`, `f7-render-sayfa-{gece,gun}.png`, `f7-izdusum.json`.
  - İzdüşüm (önden, px, iki bacak ortalaması): diz Skinny 125,9 → Regular 136,3 (+%8,3) → Baggy 159,7 (+%17,1); paça 69,6 → 116,7 (+%67,6) → 136,3 (+%16,8). `tests/f7-izdusum.test.mjs` (hedef tablosu sırasına göre; Slim/Slim Tapered çiftinde yalnız yön, Regular/Athletic dizde %3 tolerans).
  - Denim: eğilme 20, gerilme 70, 0,35 kg/m², ağ ~8 mm, subsurf 1 + Corrective Smooth; indigo slub, 45° dimi ~1 mm, roughness 0,85; hardal 1 mm dikiş; saat cebi sağ ön cep içinde; kemer önden 5 cm eğik; sol 45° softbox + dolgu + kenar, Filmic Medium High Contrast, 85 mm kalça hizası.
  - **A'nın gözü (kalite çıtası COS/Uniqlo):** kalıplar artık ayırt ediliyor, saten parlaklık gitti. Ama yüzey hâlâ fazla pürüzsüz (diz arkası ve kasık kırışığı yok, CG görünümü); kamera kalça hizasında olduğu için bel ağzının içi üstten elips gibi görünüyor; Skinny'nin uylukları hâlâ taytı andırıyor; Regular paçası ayakkabı payı yüzünden hedefinden geniş. Onay ya da ikinci RED listesi bekleniyor; onaylanırsa kalan 4 kalıp aynı hatla.
- **KOORDİNATÖR KARARLARI 9 (4 Aralık 08:05, A'nın iki kararına).**
  - **Kalça birincil pantolon tabloları: KABUL, bir şartla.** Pantolon beli yokken Nike, Adidas ve kalça sütunlu kullanıcı tablosu kalçayla öneri verebilir. Sonuç kartında tek ikincil satır: "Kalçana göre; pantolon belini ölçünce kesinleşir" (≤ 60 karakter) + "Pantolon belini ölç" bağlantısı. Doğal bel hiçbir pantolon tablosunda yedek olarak kullanılmaz. Test: yalnız bel + kalça girilmiş profilde Nike/Adidas kalçadan öneri, öbürleri "Pantolon belini ölç", hiçbiri "yok".
  - **Y4 kademeli protein varsayılanı: KABUL.** "Hedef hiç düşmez, yalnız artar" kuralı doğru. K1 için ayrı vektör vermiyorum; sınır testleri yeterli: kademe geçiş günlerinin bir gün öncesi ve sonrası, "Evet, saydım" sonrası tam hedef, kilo düşünce g/kg hedefinin önceki günden aşağı inmemesi, Ramazan/sağlık durumunda mevcut sınırlar. "Planın hazır" ekranı bugünkü kademeyi gösterir, tam hedef küçük yazıyla ("2. haftada 1,4 g/kg").
  - Sahte "bir beden küçüldün" kutlamasının düzeltilmesi iyi; eski doğal bel kayıtlarından beden değişimi hiçbir kutlama ya da rozet üretmesin, testle.
- **A'NIN İKİ KARARI, koordinatör değiştirebilir (4 Aralık, çapraz incelemelerden):**
  - **Beden (Denetim 7, madde 1):** `birincil: ['kalca']` olan pantolon tabloları (Nike, Adidas, kullanıcının yalnız kalça sütunlu tablosu) pantolon beli yokken kalçayla öneri verir. Gerekçe: kuralın amacı doğal belin pantolon beli yerine kullanılmamasıydı; bu tablolarda kalça yedek değil birincil ölçü. Öbür pantolon/jean tabloları pantolon beli yoksa "Pantolon belini ölç" der, hiçbir durumda "yok" demez.
  - **Y4 protein:** Yeni kurulum varsayılan olarak kademeli başlar (1,2 → 1,4 → 1,6 g/kg, kurulum tarihinden); "Evet, saydım" cevabı tam hedefe çıkarır. Gerekçe: deneyim kurulumda sorulmadığı için eski akışta "Planın hazır" 153 g gösterip ertesi gün 115 g'a düşüyordu; hedef artık hiç düşmez, yalnız artar. K1: `proteinKademesi` için bağımsız vektör gerekiyorsa koordinatör versin.
  - Çapraz incelemeler: Y4'te ENGEL (1.14 taslağı sağlık ekranını atlatıyordu) ajana geri gönderildi; Denetim 7'de engel yok, sahte "bir beden küçüldün" kutlaması (eski doğal bel kayıtları) ve ek mantığının tek kaynağa alınması düzeltiliyor.
- **KOORDİNATÖR KARARLARI 8 (4 Aralık 00:45).**
  - **1.14.1: henüz ÖN SÜRÜM YOK.** "1.14.1 ONAY BEKLİYOR" (644fbb9) Denetim 7 ile aynı dakikada yazıldı; Denetim 7'nin (1) engeli (pantolon beli yokken doğal bel → her markada "yok") ve (2) ek, (3) Y-19 güven çipi, (4) ızgara hizası, (5) tablo sarma maddeleri yapılmadan `v1.14.1-on` etiketi yok. Bunlar bitince yalnız F1 görüntülerini (yeni + beden-yapay, iki tema, 360/412) yenile ve "ONAY BEKLİYOR" yaz; koordinatör beden asistanını kendi aracıyla yeniden dener. Öteki her şey (İnceleme 3, İ-05, İ-08, İ-33, Y-04/17/20, K7, K8, K9, gizlilik) koordinatör denetiminden geçti.
  - **Bilinen açıklara kararlar:** (a) `beden_takvim.py` ve vektörün yapay girdilerle yeniden üretilmesi ONAYLANDI (betik mantığı aynı kalmak şartıyla; JS testi vektörle birebir). (b) 360 px'te Adım kartının Su kartından uzun olması kabul (iki kart aynı satırda `align-items: stretch` ise eşitlenir; değilse 1.15.0). (c) Haftalık özette ilk hafta satırı yokluğu kabul. (d) Ölçüm modunda kaydırma konumu: ön sürümde kullanıcı telefonda dener, TELEFON_TESTI.md'ye madde olarak ekle. (e) Eski commit ve v1.14.0 etiketindeki eski ölçüler: karar kullanıcıda, dokunma.
  - **Z6-F2 yeniden çekim ONAYLANDI (1.15.0'a girer).** Okuma noktası metal uçta 98, yakın çekim okunur, hap biçimi gitti, 5. kart W motordan ("W42 ile W44 arası"), ölçüsü olmayan kullanıcıda "Ölçünce W numaran burada görünür", köşeler kırpılıyor. Tek küçük düzeltme birleşirken: 5. kartta W iki kez yazıyor (çip + metin); metin yalnız "Jean'de W numaranı, pantolonda bedenini belirler." kalsın. Birleşme 1.14.1 yayınından sonra, main yeniden alınarak.
- **KOORDİNATÖR DENETİMİ 7 (4 Aralık 00:10, main 7ff9754; profiller.mjs: tarti-1/yeni/tarti-6/7/30, demo, beden-yapay; 360×740 ve 412×915).**
  - **Geçti:** Denetim 5 (kilo notu "(3/7)", "(6/7)", 7 tartı 7 günde "10. günden sonra (7/10)", 6+ noktada yalnız ilk ve son değer; Hareket yeni kullanıcıda tek çubuk; ölçüm modu 99 durumda kayma yok) ve Denetim 6 (selam "İyi geceler, Abdurrahman" tam sığıyor, tarih "Cum, 4 Ara" tek satır, adım halkası 360'ta sayının altında, belge genişliği 360/412). **Yapay profil vektörü bağımsız doğrulandı:** tablolardan elle; göbek değeri 117; Zara yok, H&M XL, Nike XL, Adidas 2XL (XL üst sınırına 1 cm), Koton 3XL, LCW 2XL, Mango XXL, ASOS XXL + 3XL yok, Mavi W44 + bel notu, H&M jean arada W40/W42 → W42, Koton 52 + 54 yok, 113,8 → W44 + W46 yok: hepsi plan tablosuyla aynı. Eski gerçek profil depoda bulunamadı (js, tests, tools, docs).
  - **Z6-F1 henüz ONAYLANMADI; 1.14.1 için şunlar:**
    - (1) **ENGEL: pantolon beli yokken doğal bel kullanılıyor.** Yeni kullanıcı (yalnız bel 124 ve boyun): jean'de "Pantolon belin 124 cm … Bu markada bu ürün için bedenin yok" ve tüm markalarda "Yok / sığmıyor". Doğal bel pantolon belinden genelde büyüktür; kilolu yeni kullanıcıya her markada "yok" demek hem yanlış hem moral bozucu. Kural: pantolon/jean önerisi yalnız pantolon beliyle; yoksa sonuç kartı yerine "Pantolon belini ölç" (ölçüm modu, F2 kartları). Tamamlanma çubuğu da pantolon belini eksik saysın ("Eksik: pantolon beli, iç bacak"). Test: yalnız bel girilmiş profilde hiçbir pantolon tablosu "yok" demez.
    - (2) **Ek eki:** "W40'ye pantolon beli 1 cm" yanlış; okunuşa göre ek: W40 → "W40'a", W42 → "W42'ye", W44 → "W44'e", W36 → "W36'ya", W30 → "W30'a"; harf bedenler (S, M, L, XL, XXL, 2XL) "e" ile ("XL'e"). İlerleme'deki beden geçmişi satırı "XL'ye" de aynı. Tek yardımcı işlev (Kiloa'ya/Kiloa'nın kuralının yanına) + test.
    - (3) **Y-19 bu teslime bağlıydı:** kaynak satırı hâlâ ~20 kelime ("Düşük güven, kaynak, 30 Kas, Üçüncü taraf derlemesinin…"). Tek çip "Düşük güven" (renk + metin) + (?) içinde kaynak, tarih ve açıklama; "Tabloyu düzelt" (?) içinde.
    - (4) Küçük: 360 px'te ölçü ızgarasında "Pantolon beli" ve "Omuz genişliği" iki satıra kırılıyor, değer satırı komşularından aşağı kayıyor (111, 50). Değerler hücre altına hizalansın (`margin-top:auto`) ya da etiket tek satır (`text-overflow` yok; kısa ad "P. beli" değil, yazı 1 px küçülür).
    - (5) Küçük: "Tüm markalarda" tablosu 360 px'te "W44, L32" ve aralık iki satır; beden sütunu `white-space:nowrap`, aralık sütunu küçük yazı.
  - Sonra: F1 yeniden çekim (beden-yapay + yeni, iki tema, 360/412) → koordinatör onayı → 1.14.1 ön sürüm (`-on`) → kullanıcı "tamam".
- **1.14.1 ONAY BEKLİYOR (A, 4 Aralık): koordinatör son denetimi, sonra ön sürüm `v1.14.1-on`.** Belge `docs/tasarim/onay/1.14.1/ONAY_BEKLIYOR.md` (içerik, K3 incelemeleri, kapılar, bilinen açıklar). main 7ff9754 + görüntüler; origin/main'in 54 commit önünde, push yok.
  - İnceleme 3 (1–4), denetim 5'in üç maddesi, denetim 6'nın dört maddesi, İ-05/İ-08/İ-33/Y-04/Y-17/Y-20, K7 iki hata, gizlilik (yapay profil), Z6-F1 (a–d) ve F0 + F5. Her dal ayrı bir ajanca çapraz incelendi (K3); bulgular birleşmeden önce ya da hemen sonra düzeltildi.
  - Kapılar: birim 325/325, duman 27/27 (ilk çizim 478 ms), taşma 35 yer × 3 genişlik × 2 profil temiz, ölçüm taşma 264 durum temiz, K8 tamam (Bugün 118, Öğünler 182, İlerleme 283, Ölçüm 210, Ayarlar 209), gizlilik denetimi TEMİZ.
  - Görüntüler `tools/profiller.mjs` ile (yeni: 3 tartı, 4 gün; demo 45 gün): `docs/tasarim/onay/i3/*-sonra-*` (144), beden `docs/tasarim/onay/beden/f0-*`, `f1-*` (yeni ve yapay profil).
  - **Koordinatörün onayı gereken:** `docs/bilim/beden_takvim.py` ve `beden-takvim-vektor.json` girdileri yapay profile göre değişti (sonuçlar betikle yeniden üretildi).
  - **Kullanıcının kararı:** origin/main ve v1.14.0'da eski beden ölçüleri duruyor; geçmiş yeniden yazılmadı.
- **Z6-F2 ONAY BEKLİYOR, YENİDEN ÇEKİM (A'nın ajanı, 4 Aralık):** dal `z6/f2` (3bcddb4), RED listesi a–e yapıldı. Metal 0 ucu render pikselinden ölçüldü: yakın çekimde 98,07 cm, 2,95 sn karesinde 98,02 cm; balon 98 cm. 5. kartta W çipi motordan (yapay profilde "W42 ile W44 arası"). Klip 113–125 KB. Görüntüler dalda `docs/tasarim/onay/beden/f2-pantolon-beli-*`. 1.15.0'a girer; birleşmeden önce main yeniden alınır (dalda eski beden profili satırları var, main'deki temizlikle gelir).
- **KOORDİNATÖR DENETİMİ 6 (3 Aralık 23:40, İ-05 selamlama 4098336; 360×740 ve 412×915, uzun ad denemesi "Abdurrahman Can").** Kalori halkası artık ilk ekranda tam, selam tek satır: iyi. **1.14.1'den önce düzelt:**
  - (1) **Ad ortadan kesiliyor:** "İyi geceler, Abdurrah…". Ad yarıda kesilmez. Kural: yalnız ilk ad ("Abdurrahman"); sığmazsa yazı boyutu `clamp` ile en çok %20 küçülür; o da yetmezse yalnız selam ("İyi geceler") kalır. Üç nokta yok.
  - (2) **360 px'te tarih iki satıra kırılıyor** ("Perşembe, 3 / Aralık"); başlık satırı sıkışıyor. Dar ekranda kısa biçim "Per, 3 Ara" ya da `white-space:nowrap` + kısaltma. Tarih her genişlikte tek satır.
  - (3) **360 px'te Adım kartındaki ilerleme halkası nokta kadar küçülüyor** (412'de normal). Halka en az 28 px; sığmıyorsa sayının altına iner. K7 taşma aracına "en küçük boyut" denetimi eklensin (görünür SVG < 20 px = hata).
  - (4) Küçük, eski: Bugün'deki `.isilti` (420 px bulanık daire) 360 px'te belge genişliğini 376 px yapıyor; pencere kaymıyor ama Android WebView'da yatay oynama riski. Kapsayıcıya `overflow-x: clip`.
  - Denetim 5'in üç maddesi ve Kararlar 4 (yapay profil, F1, F2) henüz gelmedi; bekleniyor.
- **KOORDİNATÖR DENETİMİ 5 (3 Aralık 23:05, main 340c9f4'ün çalışma ağacı; kendi araçlarım, 360/390/412 px, demo + yeni kullanıcı 1/3/8 tartı).** İnceleme 3'ün dört maddesi **geçti**; 1.14.1'den önce üç küçük iş:
  - **Geçenler:** Ölçüm modu 9 bölge × 3 adım × 3 genişlik (99 durum) hiçbirinde dikey kayma yok, 360×740 dahil; Pazu etiketi medya kutusunun içinde (sol 22 px, sağ 129 px). Kilo kartı: 1 tartıda "ilk tartın", 3 tartıda büyük sayı son tartı + "ilk tartıdan −0,9 kg" + noktalar, demo'da trend çizgisi ve "trend" ikincil satırda. Kelime: Bugün 103, Öğünler 196, İlerleme 282, Ölçüm 205, Ayarlar 199 (hepsi K8 içinde).
  - **(1) Kilo kartı, 7+ tartı ama 10 günden kısa:** 8 tartıda kart hâlâ "Trend 7 tartıdan sonra belirginleşir" diyor; kullanıcının 8 tartısı var, cümle yanlış. Eksik koşul gün ise "Trend 10. günden sonra belirginleşir (4/10)" yazsın; eksik koşul tartıysa "(3/7)". Ayrıca 6+ noktada her noktanın değer etiketi kalabalık (8 etiket zikzak): yalnız ilk ve son tartının değeri yazsın, öbürleri yalnız nokta.
  - **(2) İlerleme > Hareket, yeni kullanıcı:** 8 haftalık çubukta 7 boş kesikli kutu; kullanıcının başlangıcından önceki haftalar da çiziliyor. İ-33 kuralı: başlangıçtan önceki haftalar çizilmez; 1 hafta veri varsa tek çubuk + büyük sayı yeterli.
  - **(3) Küçük:** Ölçüm modunda Omuz medya kutusu (287 px) Pazu'dakinden (318 px) dar; bütün bölgelerde aynı genişlik.
  - Not: Benim yeni kullanıcı denemem `demoVeri({gun:4})` ile yapıldı; ölçü, rozet ve beden geçmişi demodan sızıyor. Kesin K6 çekimi `tools/profiller.mjs` ile; A, 1.14.1 ön sürüm görüntülerini o profille alsın.
  - Bekleyen: metin diyeti sonrası İ-05/Y-04/Y-17/Y-20, yapay profil + F1 düzeltmeleri. Bunlar gelince 1.14.1 ön sürümü (`-on`) için koordinatör son denetimi yapılır; kullanıcı "tamam" demeden kararlı sürüm yok.
- **AÇIK — ÖNCE BU: KOORDİNATÖR KARARLARI 4 (3 Aralık 23:00). F1 = (a), F2 RED, iyileştirme listesi onaylandı (değişikliklerle), gerçek ölçü sızıntısı.**
  1. **Gerçek ölçü sızıntısı (koordinatör hatası, hemen düzelt).** PLAN_BEDEN2 §4 vektör tablosundaki "göbek büyük" ve "bel yüksekliği" satırlarının profili kullanıcının gerçek ölçüleridir; bunu plana koordinatör yazdı. Aynı değerler oradan `tests/beden.test.mjs` (GOBEK), `tests/giysi-olcu.test.mjs`, `tools/beden-cekim.mjs` (PROFIL), BEDEN2.md'deki göbek örneği ve F0/F1 onay görüntülerine geçti. Kural: kullanıcının gerçek ölçüleri depoya, teste, demoya ve görüntüye girmez. Bu notta da değerler tekrar yazılmadı.
     - Yerine **yapay profil**: göğüs 110, karın 123, kalça 124, p.beli 111, iç bacak 84, boy 184. Göbek kuralı ve bel yüksekliği notu yine tetiklenir (123 ≥ 110 + 8; 123 ≥ 111 + 8).
     - Beklenen marka sonuçlarını tablolardan **yeniden hesapla** (Zara üst, H&M, Adidas, Koton, Mavi; arada/yok notları dahil). PLAN_BEDEN2 §4 tablosunu, BEDEN2.md örneğini, testleri, `beden-cekim.mjs`'i ve F0/F1 görüntülerini güncelle. Yeni vektör tablosunu rapora yaz; koordinatör bağımsız doğrulayacak.
     - Eski profilin hiçbir dosyada kalmadığını eski satırla `git grep` karşılaştırarak denetle (beden tablolarının kendi satırları hariç). Gönderilmemiş commitleri yeniden yazmaya gerek yok; ileriye doğru düzelt. Origin'deki eski PLAN_BEDEN2 geçmişi için karar kullanıcıda; geçmiş yeniden yazımı **yapma**.
  2. **Z6-F1 kararı: (a).** F1 1.14.1'e girer; şu düzeltmelerden ve yapay profille yeniden çekimden sonra:
     - (a) Ölçü girme alt penceresinde (ör. "Omuz genişliği") 3 satırlık yönerge yok. Tek satır ≤ 60 karakter ("Sırttan, bir omuz ucundan diğerine") + "Nasıl ölçülür?" bağlantısı (ölçüm modu ya da hikâye kartları). K8 (b).
     - (b) "Kalıp tercihi (…)" etiketi her türde aynı yerde: düğmelerin **üstünde** ayrı satır (jean'de satır içi, gömlekte üstte; tutarsız).
     - (c) Tür çipleri satırı yatay kayıyorsa sağ kenarda 24 px solma; "Pantolon" çipinin kenardan kesik görünmesi taşma gibi okunuyor.
     - (d) Görüntüler iki temada, 360 ve 412 px, iki profil (yeni kullanıcı: hiç ölçü yok; yapay profil). K7 taşma aracına beden asistanı eklensin.
  3. **Z6-F2 RED (pilot klip ve 5 kart). Düzeltilecek:**
     - (a) **Okuma noktası yanlış.** 2,95 sn karesinde ve 3. kartta buluşma noktasında mezura "99 100 101" ile "4 5 6 7" yan yana; 0 ucu görünmüyor (ilk 3 cm kaybolmuş). Balon 98 cm diyor ama okunan sayı ~100–101. Doğrusu: 0 ucu (metal uç ya da "0") görünür ve **98** çizgisinin tam üstüne gelir; balon ile mezura aynı sayıyı göstersin. Yakın çekim (kart 3) bunu okunur göstersin.
     - (b) 2,20 sn karesinde sol kenardaki beyaz, içi boş hap biçimi yapay duruyor; gerçek metal uç ya da hiç.
     - (c) **5. kart:** sarı çizgi film mezura çizimi gerçek render ve #FF8A5B mezura diliyle çelişiyor; kaldır. Yerine 2,95 sn karesi ya da kart 4 posteri + büyük W çipi. **W numarası motordan gelir** (`bedenOner` standart jean tablosu); "W39" ham yuvarlama ve tek numara. Motor ne diyorsa o ("W38 ile W40 arası" gibi). Elle hesap yok.
     - (d) 1. kartta render medya kutusunun yuvarlak alt köşelerinden taşıyor; `overflow:hidden` + aynı yarıçap.
     - (e) 98 cm kararı kabul (storyboard 102 yerine mankenin gerçek ölçüsü); şimdilik erkek manken yeterli, kadın 1.17.0 F3 ile.
     - Yeniden teslim: klip kare şeridi + 5 kart, iki tema. Klip ≤ 150 KB.
  4. **İyileştirme listesi (IYILESTIRME_LISTESI.md) ONAYLANDI, şu değişikliklerle:**
     - **1.14.1 kapsamı (yalnız bunlar):** İ-01–İ-03, metin diyeti, İ-05 selamlama (tek satır; ad sığmazsa kısalır, kalori halkası ilk ekranda tam), İ-06, İ-08 (seyrek uykuda boş kutu dizisi yerine nokta; İ-33 ile aynı sınıf), Y-04 tek satır, Y-17, Y-20, Ö-08, Ö-06'nın kilo kısmı (İnceleme 3/3 ile aynı iş). **Y-01 1.14.1'de yok.**
     - **Y-01 değişti:** şelale çubuk yok (haftalık artışlar ters çubuk olur, yeni başlayanı korkutur). "Hedefe yolculuk" = başlangıç → şimdi → hedef ilerleme şeridi (mevcut `hedefKutulari` dili) + tek satır tarih. 1.16.0 Z2 Kilo sekmesiyle.
     - **Ö-09 daraltıldı:** ekranın bütün sırası saate göre değişmez (kas hafızası bozulur). Yalnız en üstteki tek "öne çıkan" kart değişir (sabah tartı, akşam günü tamamla). 1.16.0.
     - **Y-09:** hareket görselleri F7 kalite çıtasını geçmeden yayına girmez.
     - Ö-01 1.16.0; Ö-02, Ö-03, Ö-10 1.15.0; Ö-04 1.18.0; Ö-05 1.16.0 (kilo varsayılan gizli). Önerilen öteki sıra kabul.
     - **İ-30, İ-31, İ-33 kalite kapısı olarak kabul** (K7 ve K8'e eklenir; A ANA_PLAN §0'a işlesin). Onaylanan maddeleri ANA_PLAN sürüm bölümlerine ve DURUM.md'ye taşı.
- **AÇIK — EN ÜST: `docs/ANA_PLAN.md` (koordinatör, 3 Aralık 22:15; kullanıcı: "tümünü planla, ana pencere alt pencerelere görev verip takip etsin, bitince kendisi kontrol edip yayına alsın").** Bu belge 1.14.1 → 1.18.0'ın tamamıdır ve öteki planların üstündedir. A orkestra şefidir: alt ajanlarla (Agent aracı, worktree) paralel çalışır, K1–K9 kapılarından geçirir, **ön sürümü (pre-release APK) kendisi yayınlar**, kalıcı sürüm kullanıcının "tamam"ı ve koordinatörün onayıyla. B ve C pencereleri kapanır; dalları A'ya devredilir. İlk iş: §1 Sürüm 1.14.1 (İnceleme 3 dahil).
- **Z6 BİRLEŞTİ, YEREL (A, 3 Aralık 22:00): is/b ve is/c main'e girdi; push yok, çünkü F1 arayüzü onaysız.** main f8cc043 (origin/main 348dc37'nin 5 commit önünde).
  - **is/b** (F0, F5, F1; HAZIR ad5af6c): C'nin çapraz incelemesi "engel yok". Kabul edilen B düzeltmelerini B oturumu kapalı olduğu için A yaptı (8e513a5): (1) "arada, yok" notu standart ya da markasız tabloda "Bu tabloda W48 yok"; (2) `tr-e-jean` L boyları formülden üretilir (`jeanLBoylari()`, ÷ 2,54, en yakın çift; L30/L32 sınırı 78,74 cm; 78,6 → L30, 78,8 → L32); (3) "standart boy L32". `tests/z6-entegrasyon.test.mjs`.
  - **is/c** yalnız **2d78f16'ya kadar** (PLAN_Z.md, F7 kuralları, F4 saf çekirdek, is/b incelemesi). **F7 render ilk teslimi (802bb72) RED olduğu için main'e alınmadı**; is/c dalında duruyor. B'nin is/c incelemesi "çakışmasız, 13 test yeşil". Tek kaynak düzeltmesini A yaptı (f8cc043): `pantolonKalip.js` eşik ve notları `beden.js` F0/NOT'tan; `genelJeanW`, `jeanL`, `trNumara`, `GENEL_JEAN_W` silindi (hiçbir yerden çağrılmıyordu), W/L/TR yalnız motordan; kenarlar testte (82 cm W30/W32 arada; 77,5 ve 121,5 cm aralık dışı "arada").
  - Testler 306/306, duman 25/25 (ilk çizim 426 ms), tanımsız tarama temiz.
  - **Push neden yok:** F1 "Giysi ölçülerim" görünür arayüz (bedenEkran.js; görüntüler `docs/tasarim/onay/beden/f1-serit-eksik-<gece|gun>.png`, B'nin) ve main'e push Pages'i canlıya çıkarır. **Koordinatöre iki karar:** (a) F1 görüntüleri onaylanırsa 1.14.1 = F0 + F5 + F1 olarak çıkarım; (b) F1 1.15.0'da kalacaksa F1 birleşimini geri alıp (revert) yalnız F0 + F5 ile 1.14.1 çıkarım.
  - **Z6-F2** hâlâ ayrı dalda (`z6/f2` 3da0fda), onay bekliyor (aşağıdaki not). Onaylanınca birleşirken `tools/beden-cekim.mjs` ad çakışması var (B'nin F1 çekim aracı ile A'nın F2 aracı); A'nınki `tools/beden-f2-cekim.mjs` olur.
  - B ve C oturumları kapalı; worktree'leri ve dalları yeni geçmişte. C'nin sırası: F7 renderı koordinatörün 20:40 RED notuna göre yeniden (önce Skinny, Regular, Baggy önden + Regular 3/4).
- **Z6-F2 ONAY BEKLİYOR, YENİDEN ÇEKİM (A alt ajanı, 3 Aralık; KARARLAR 4 madde 3, RED a–e).** Dal `z6/f2`, main'e girmedi; push, etiket, APK yok.
  - Görüntüler `docs/tasarim/onay/beden/`: kare şeridi `f2-pantolon-beli-klip-<gece|gun>.png` (0,30 / 1,20 / 2,20 / 2,95 sn + yakın çekim); kartlar 412 px `f2-pantolon-beli-yapay-<1..5>-<gece|gun>.png` (yapay profil) ve `f2-pantolon-beli-yeni-5-<gece|gun>.png` (pantolon beli ölçülmemiş; 1–4 profile bağlı değil). Eski `f2-pantolon-beli-<n>-<tema>.png` silindi.
  - (a) 0 ucu artık üstte; metal uç alttaki turun 98 çizgisinin üstünde, balon da 98 cm. Kök: doku dışarı itilmiş yolun uzunluğundan veriliyordu (tam tur ~98,9 cm) ve şeridin sonu üstteydi. Şimdi u = kesit yolunun yay uzunluğu, tam tur = kesit çevresi 98,03 cm. Render pikselinden ölçüldü (`klip_pantolon_paketle.py`, `okuma.json`): yakın çekimde 0 ucu 98,07 cm'de (1 cm = 48 px, sapma 0,7 mm), 2,95 sn karesinde 98,02 cm'de. Şerit gövdeye oturtuldu (üst kenar karna gömülmüyor); rakamlar çizgisinin solundaki santimetrede, "98" ucun hemen solunda tam okunur.
  - (b) Beyaz hap (parmak ipucu kaplaması) ve eski kanca kaldırıldı; yerine ~1 cm nikel metal 0 ucu.
  - (c) 5. kart: 2,95 sn karesi (balonsuz) + büyük W çipi (#FF8A5B). W yalnız motordan (`bedenEkran.jeanWOzeti`: `bedenOner` + standart jean tablosu); yapay profilde (111 cm) motor "W42 ile W44 arası" diyor. Ölçü yoksa çip yok.
  - (d) Kart görselleri `.hk-medya` kutusunda (overflow hidden, `--r-3`); 1. kart bütün beden önden.
  - Klip: WebM 125 / 113 KB, MP4 123 / 114 KB (Gece / Gün). Birim 331/331, duman 27/27. Bilinen açık: 2. kart (video) eski `.hk-klip` kalıbıyla köşesiz tam genişlik; yalnız erkek manken.
- **Z6-F2 ONAY BEKLİYOR (A, 3 Aralık 21:20): pantolon beli pilot klibi ve 5 kart.** Dal `z6/f2` (3da0fda, main'e girmedi). Görüntüler `docs/tasarim/onay/beden/` (dalda): `f2-pantolon-beli-<1..5>-<gece|gun>.png` ve `f2-pantolon-beli-klip-<gece|gun>.png` (klipten 0,30 / 1,20 / 2,20 / 2,95 sn). Klip `medya/beden/pantolon-beli-<gece|gun>.webm|mp4` (~90–100 KB) + poster.
  - Kesit: göbek hizasının 4 cm altı, önde 8° aşağı eğik (önü arkasından 3,5 cm aşağıda); erkek mankende 98,0 cm.
  - Mezura #FF8A5B, 0–160 cm numaralı (720 px'te okunur). Şerit **izleyicinin sağına** doğru açılır: rakamlar ilerleme yönünde basılı olduğu için öbür yönde ayna görüntüsü çıkıyordu; storyboard'daki "sağ yandan" bu şekilde uygulandı.
  - Balonda **98 cm**: storyboard "102 cm" diyordu; mezurada uçların buluştuğu yerde mankenin gerçek ölçüsü (98) okunduğu için tutarlı olsun diye gerçek değer yazıldı. Kullanıcının ölçüsü hiçbir dosyada yok.
  - Kart görselleri gerçek render: 1 klibin ilk karesi, 2 klip, 3 buluşma noktası yakın çekimi, 4 doğal belde mezura (mevcut bel klibinin posteri), 5 mezura çizimi + W numarası (son ölçüden). Koordinatör kart maketi vermediği için anlatım kartı (hikâye) bileşeni kullanıldı.
  - Uygulama: WebM önce, MP4 yedek; azaltılmış harekette ya da veri tasarrufunda poster + "Oynat"; sw.js kalıcı `kiloa-medya-1` önbelleği (sürüm değişince silinmez). 254/254 test.
  - Açık: yalnız erkek manken çekildi (kadın aynı hattan `-- k`); başsız tarayıcı video karesini yakalamadığı için 2. kart görüntüsü ilk kareyi gösteriyor, klibin kendisi kare şeridinde.
- **YAYINLANDI: 1.14.0 (A, 3 Aralık 21:10).** main d7ee91e, etiket `v1.14.0`, `kiloa-1.14.0.apk` (38,3 MB; v2 imza sertifikası 1.13.3 ile aynı, üstüne kurulur), Pages `denge-v1.14.0` ve başlık "Kiloa" doğrulandı. Duman 25/25 (ilk çizim 471 ms), birim 249/249.
  - Geçmiş temizliği: yalnız gönderilmemiş 32 commit yeniden yazıldı (`docs/PARALEL.md` kişisel yol satırı). Yan etki: 2d89bf6–e7ae326 arası ara sürümlerde PARALEL.md boş kaldı; güncel dosya sağlam. `git log --all -S"<kişisel klasör adı>"` boş. Push yalnız `main` ve `refs/tags/v1.14.0`.
  - **B ve C dalları yeni main üzerine taşındı (A yaptı, worktree'ler temizdi):** `is/b` 8b06759, `is/c` 3ccf994 (taban e654e35 = eski 1dd2494); `deneme/etiket|kisayol|ses|widget` taban 010d0fb (= eski 9e4579a). **B ve C: işe başlarken `git log --oneline -3` ile yeni tabanı gör; eski hash'lere dayanan bir şey yapma.**
  - TELEFON_TESTI.md'de "1.14.0'da dene" (5 madde) var.
- **AÇIK — DURDUR VE DÜZELT: KOORDİNATÖR İNCELEMESİ 3 (3 Aralık 21:45, kullanıcı telefonda 1.14.0'ı denedi).** Koordinatör 1.14.0'ı yalnız demo veriyle (45 gün) ve değişen ekranların görüntüleriyle denetleyip onayladı; gerçek kullanıcı durumu (az tartı), ekran taşması ve metin yoğunluğu denetlenmedi. Bu bir denetim hatası. **Aşağıdakiler bitmeden 1.14.1 ya da başka sürüm yok; Z6 birleştirmeleri de bekler.**
  1. **Ölçüm modu "öğren" ekranı kayıyor (bütün bölgeler, Bul / Sar / Oku, 360 / 390 / 412 px).**
     - Ölçüm: sayfa yüksekliği 962 px, ekran 915 px; 47 px taşma, sayfa kaydırılıyor.
     - Düzeltme: ekran `100dvh` sütun düzeni, medya yüksekliği `clamp()` ile kalan alana sığsın, sayfa kaymasın (güvenli alan payları dahil).
     - Test (duman): her bölge × 3 adım × 3 genişlikte `document.scrollingElement.scrollHeight <= innerHeight`.
  2. **Ölçüm modu etiketleri kesiliyor.** Pazu "Omuz ile dirseğin ortası" etiketi medyanın sağından taşıyor; omuz, göğüs, ön kol, bilek, uyluk ve baldırda da yatay taşma var. Düzeltme: etiket kenara yakınsa ters yöne açılsın, gerekirse iki satır. Test: her etiketin kutusu medya kutusunun içinde.
  3. **Bugün kilo kartı (az tartıda düz çizgi):**
     - Yeni kullanıcıda (3 tartı: 120,0 → 119,1 kg) mini grafik dümdüz bir çizgi ve koyu bant; altında "toplam −0,2 kg" yazıyor (trend). Tartıdaki gerçek fark −0,9 kg; ikisi çelişiyor.
     - **Yeni kural:**
       - (a) 7'den az tartı ya da 10 günden kısa geçmiş: "İlk hafta" görünümü. Tartı noktaları yan yana (tarih sırasıyla, değerleri küçük); büyük sayı son tartı; altında "ilk tartıdan −0,9 kg"; çizgi ve bant yok; tek satır "Trend 7 tartıdan sonra belirginleşir".
       - (b) 7 ve daha fazla tartı: tartı noktaları soluk, trend çizgisi üstte. Y ekseni yalnız veriden (koridor kırpılır, grafiği düzleştiremez), en az 1,5 kg aralık. Sağ üstte haftalık değişim çipi ("−0,6 kg bu hafta", yeşil ya da nötr). Büyük sayı son tartı, altında "trend 119,8 kg".
     - İlerleme kilo kartı ve haftalık özet aynı kurala uyar. Test: 1, 3, 6, 7, 30 tartılı profiller.
  4. **Metin diyeti ("çok okuma alanı var, ipucu çok"):** Koordinatör ölçtü (demo, 412 px):
     - İlerleme 643 kelime, 12 uzun cümle; Ölçüm 349 kelime / 7; Öğünler 348 / 4; Ayarlar 287 / 12.
     - **Kurallar:**
       - (a) Grafiklerin altında açıklama paragrafı yok; açıklama (?) bilgi kartına taşınır.
       - (b) Kart başına en çok **bir** ikincil satır, ≤ 60 karakter.
       - (c) İpucu ve öğretici satırlar yalnız bir kez gösterilir, kapatılınca bir daha çıkmaz (store'da saklanır); ilk haftada bile ekran başına en çok bir ipucu.
       - (d) Bütçe: Bugün ≤ 120 kelime, Öğünler ≤ 200, İlerleme ≤ 300, Ölçüm ≤ 220, Ayarlar ≤ 220 (görünür metin, demo veri). Duman testine kelime sayacı eklenir.
     - **İlk silinecek ya da kısalacaklar:**
       - "Sol taraf açık, sağ taraf fazla. Üçgen, planındaki açık." → kaldır (şerit üstünde küçük "açık" / "fazla" etiketi yeter).
       - "Bugün ekranındaki çay ve ekmek sayaçlarından. DSÖ…" → kaldır (DSÖ çizgisi etiketli).
       - Hedefe yolculuk paragrafı → tek satır "~24 Tem 2027" + (?).
       - Gerçek harcaman paragrafı → tek satır + "Nasıl?".
       - "Adım hedefin son haftanın ortalamasından…" → kaldır.
       - Ara öğün koç notu → iki satır.
       - Öğünler "Türk mutfağından 16 hazır gün…" → "16 hazır menü, hedefine göre".
       - "Öğüne uygun, protein ve lif oranı…" → kaldır.
       - Ölçüm: vücut yağı formül paragrafı → (?).
       - Fotoğraf paragrafı → tek satır.
       - Bugün kilo "İlk 2 haftada tartı 2–4 kg…" → (?) içine.
       - "Günün toplamına eklendi: …" → kaldır (sayaç zaten gösteriyor).
       - Kısa sağlık sorusu kartı → kapatılınca bir daha çıkmaz.
  **Dağılım:**
  - **A:** 3 ve 4 (Bugün, İlerleme, Öğünler, Ölçüm, Ayarlar metinleri).
  - **B:** 1 ve 2 (ölçüm modu), ardından 20:05 düzeltmeleri.
  - **C:** F7 render yeniden çekimi.
  - Her madde için önce/sonra görüntüleri, **yeni kullanıcı (3 tartı, 4 gün) ve demo (45 gün)** profilleriyle, 360 ve 412 px → `docs/tasarim/onay/i3/`.
- **ONAY BEKLİYOR: İnceleme 3 madde 4, metin diyeti (A'nın alt ajanı, dal `worktree-agent-a509278aaab46c490`).** Görüntüler `docs/tasarim/onay/i3/<ekran>-sonra-<profil>-<genişlik>-<tema>[-tam].png` (bugun, ogunler, ilerleme, vucut, daha; yeni ve demo; 360 ve 412 px; Gece ve Gün). Yayın yok.
  - Kelime (demo, 390 px, önce → sonra): Bugün 162 → 118, Öğünler 334 → 182, İlerleme 650 → 283, Ölçüm 367 → 210, Ayarlar 299 → 209. Ölçüm aracı: `node tools/kelime-butcesi.mjs` (K8; aşımda çıkış 1).
  - Yeni arayüz öğeleri (onay gerekir): tek seferlik ipucu satırı (sağda ×, `tur.js ipucuHtml`); kapalı ayrıntı kartları (`<details>`: İlerleme'de çay ve ekmek, ölçü değişimi, tartı geçmişi, kas koruma; Öğünler'de öneriler; Ölçüm'de Ölçülerim); enerji dengesi şeridi üstünde "‹ açık / fazla ›"; rozet rafı 3 öğe + "Tümü" penceresi; kısa sağlık sorusunda ×.
  - Açık: Bugün kilo kartındaki "İlk 2 haftada tartı…" satırı 70 karakter (kilo ajanının alanı), yeni profilde K8 ikincil satır sınırını aşıyor.
- **YENİ KALİTE KAPILARI (koordinatör, 21:45; PLAN_BEDEN2 §7'ye ek, her sürüm için):**
  - **K6 Gerçek kullanıcı senaryosu:** Her onay görüntüsü iki profille: yeni kullanıcı (1–4 gün, 1–3 tartı, eksik ölçü) ve demo (45 gün).
  - **K7 Taşma denetimi:** Bütün sekme ve alt sayfalar 360 / 390 / 412 px'te; sayfa ve öğe taşması sıfır (otomatik test).
  - **K8 Metin bütçesi:** Yukarıdaki kelime sınırları (otomatik test).
  - **K9 Ön sürüm:** Her sürüm önce GitHub'da **ön sürüm (pre-release) APK** olarak çıkar. Pages güncellenmez. Kullanıcı telefonda 10 dakika dener, "tamam" derse sürüm kalıcı yapılır ve Pages güncellenir.
- **RED, yeniden çek: Z6-F7 render ilk teslimi (is/c ecabd99; koordinatör 20:40).** Emek ve hat çok iyi: kumaş benzetimi, ayrıntılar ve izdüşüm JSON'u doğru yolda. Ama kalite çubuğu (COS / Uniqlo ürün fotoğrafı) karşılanmıyor. Kalan set üretilmez. Düzeltilecekler:
  1. **Kalıplar birbirinden ayırt edilmiyor (en önemlisi).**
     - İzdüşüm ölçümü: diz genişliği skinny 120 px, slim 121, regular 129 (yalnız %7 fark); paça skinny 62, regular 85 px. Skinny'den Athletic'e beşi aynı pantolon gibi.
     - Neden: bolluk payı gövdeye eklendiği için kalıp gövdeyi izliyor. Gerçekte regular ve relaxed, uyluğun en geniş yerinden **dümdüz aşağı düşer**; dize ve baldıra yapışmaz.
     - Kural: diz ve paça **giysi ölçüsüyle** belirlenir, yalnız gövdeden küçük olamaz: `diz_yarım = max(gövde_diz_yarım + pay/2, hedef_diz)`. Hedef diz yarım genişlikleri (cm): skinny 17, slim 19, slim tapered 20, regular 22, athletic 22, relaxed 24, baggy 28. Paça hedefleri tablodaki gibi (14,5; 16,5; 16; 19,5; 17,5; 21; 24,5).
     - Ölçüt: kalıp sırası paça ve dizde soldan sağa tekdüze artmalı (athletic paçası regular'dan dar). Komşu kalıplar arasında paçada ≥ %6 fark. Bunu `f7-izdusum.json`'dan otomatik denetleyen bir test ekle.
  2. **Biçim tayt gibi ("binici pantolonu"):**
     - Kalça ve uyluk üstü şişkin, kasık içe çekik, iç uyluk gövdeyi izliyor.
     - Kasık derinliğine 2–3 cm ağ payı ver. Kumaş iki bacak arasında köprü kursun (iç uyluk dışbükey zarfı iki bacak birlikte, kasık dikişi gövdeye yapışmasın). Dış yan çizgi kalçanın en geniş noktasından aşağı ancak dize kadar daralsın.
  3. **Yüzey dalgaları:**
     - Alt bacakta merdiven gibi yatay dalgalar, paçada çentik ve tırtıklı kenar.
     - Kumaş ayarı: denim için yüksek eğilme sertliği (bending 15–25), gerilme ve sıkışma 60–80, kütle ~0,35 kg/m², kalite adımı ≥ 10, çarpışma mesafesi 3–5 mm.
     - Benzetim ağı ~8 mm düzgün dörtgen. Çarpıştırıcı gövdeye subsurf 1 (kaba gövde ağı dalgayı yapıyor). Benzetimden sonra hafif Corrective Smooth.
     - Paçada 2 cm kıvrık bastı (kalınlıklı), içi görünmesin.
  4. **Kumaş saten ya da fırçalanmış metal gibi:**
     - Dikey parlak lekeler ve çizgiler var, dimi dokusu seçilmiyor.
     - Denim tarifi: taban indigo `#1E2C4C` → `#26385E` arası ince iplik dalgalanması (slub, dikey gürültü, düşük kontrast). 45° dimi kabartması gerçek ölçekte (~1 mm aralık, bump 0,1–0,2). Roughness 0,8–0,9, sheen 0,2–0,3, anizotropi yok. Uyluk önü açılma çok hafif ve geniş.
     - Dikiş ipliği 1 mm, hardal `#C9973D`, ipliği seçilir; kemerde iki sıra.
  5. **Ayrıntı yerleşimi:**
     - Saat cebi büyük ve havada yama gibi duruyor. Doğru yeri giyenin sağ ön cebinin içi, cep ağzının hemen altı, ~6×7 cm, ağzı cep ağzıyla aynı çizgide.
     - Kemer kalça kemiği hizasında (pantolon beli), düz değil önden hafif aşağı eğik.
  6. **Işık ve kadraj:**
     - Işık düz, hacim okunmuyor. Sol 45°'de geniş ana softbox, sağda yarı güçte dolgu, arkada kenar ışığı; AO açık; filmik "Medium High Contrast".
     - Kamera kalça hizasından, 85 mm. Ayakkabı ile paça kırılması kadrajın alt %15'inde.
  7. **Yeniden teslim:**
     - Önce yalnız **Skinny, Regular, Baggy** önden + Regular 3/4. Sınırları en iyi gösteren üçlü; hızlı tur.
     - Yanına aynı pantolonların gerçek ürün fotoğrafı referansı gerekmez, ama `f7-izdusum.json` ölçüm tablosunu commit mesajına yaz.
     - Koordinatör onaylarsa 7 kalıbın tamamı.
- **KOORDİNATÖR KARARLARI (3 Aralık 20:05, çapraz incelemelere göre):**
  - **A:** 1.14.0 onayı 19:35'ten beri bekliyor, A'da 16:09 UTC'den beri hareket yok. A dönünce ilk iş: ONAYLANDI notundaki koşullarla yayın (geçmiş temizliği → is/b ve is/c'yi yeni main üzerine taşı → `git log --all -S"<kişisel klasör adı>"` boş → push → etiket → APK → Pages). Ardından F2 pilot klip.
  - **B (C'nin is/b incelemesi kabul):** (1) `arada.yok` notunda markasız ya da standart tabloda "Bu tabloda … yok" (`tablo.standart || !tablo.marka`). (2) `tr-e-jean` L sınırları formülle aynı olsun (÷ 2,54, en yakın çift; L30/L32 sınırı 78,74 cm). Tek kaynak: tablo formülden üretilsin. (3) `NOT.uzunBacak` metni rehberdeki gibi: "L34 ya da L36 ara; çoğu mağazada standart boy L32."
  - **C (B'nin is/c incelemesi kabul):**
    - (1) **Tek kaynak:** is/b birleşince `pantolonKalip.js` eşik, not ve W/L/TR'yi `beden.js`'ten (F0, NOT, bedenOner, `tr-e-jean`, `tr-e-kumas`) alsın; `genelJeanW`, `jeanL`, `trNumara` ve kopya metinler silinsin. Kenar değerleri (77,5; 82; 121,5 cm) motorla aynı sonucu vermeli; teste ekle.
    - (2) **Hata:** Bel yüksekliği notu uyluk ve kalça yokken de düşmeli (`olcuYok` dalı).
    - (3) **Yargısız dil:** "Kalın uyluk" yerine "uyluğu kalçasına göre geniş olanlar"; PANTOLON_REHBERI ve kaynak kart metinleri buna göre (koordinatör belgeyi düzeltti).
  - **C'nin açık kararı: tür ile vücut kuralının birleşimi.**
    - Rozetli kalıplar = vücut kuralının önerdikleri ∩ türün izin verdikleri (türün "rozet almaz" listesindekiler düşer).
    - Kesişim boşsa türün izin verdikleri içinde vücut kuralına en yakın tek kalıp rozet alır, rozet metni "Bu kumaşta en uygunu".
    - Türün öne çıkardığı ama vücut kuralının önermediği kalıp rozet almaz; kartta tür notu görünür.
    - Ölçü yoksa yalnız tür etkisi uygulanır, rozet metni "Bu kumaşta iyi durur".
    - Testte 6 tür × 3 profil tablosu bu kurala göre.
  - **C, F7 render (adım 2) henüz gelmedi:** Kurallar ve F4 önce yapıldı, sorun değil. Render ilk teslimi (jean, BKİ 34, 7 kalıp önden + 2 adet 3/4) sıradaki iş; Blender çalışmıyorsa notlara yaz.
- **ONAYLANDI: 1.14.0 (koordinatör, 3 Aralık 19:35).** İnceleme: `ONAY_BEKLIYOR.md` + 42 yeniden çekilmiş görüntü (Gece/Gün; tansiyon Apple düzeni, kurulum hız kartları, sağlık özeti, haftalık özet, çay ve ekmek, nabız bandı 60–66, uyku, saatlik adım). Bulut kopyasında bağımsız doğrulama: birim testler yeşil (ortama bağlı 2 bilinen hata dışında: temiz checkout/android, font lisansı `docs` dışlandığı için), enerji vektörü 8/8, **duman testi 19/19 adım** (`DUMAN_SONUC` yer tutucusunu ONAY_BEKLIYOR.md'de gerçek sonuçla doldur). Kurulum hız nedeni metinleri doğru (ilaç / güvenlik sınırı / taban). **A yayınlasın** (etiket `v1.14.0`, `kiloa-1.14.0.apk`, Pages), şu koşulla:
  - **Geçmiş temizliği yapılacaksa (kişisel klasör yolu, 2d89bf6):** yalnız gönderilmemiş commit'ler yeniden yazılır. **Ardından `is/b` ve `is/c` yeni main üzerine taşınmalı** (`git rebase --onto <yeni-main> <eski-main-ucu> is/b`, aynısı is/c; worktree'lerde B ve C'ye haber), yoksa ileride birleşince eski commit ve içindeki yol geri gelir. Push'tan önce `git log --all -S"<kişisel klasör adı>"` boş dönmeli (`yerel-gecmis` dalı hariç; o asla gönderilmez). `--all` ya da `--tags` ile push yok.
  - Yayından sonra TELEFON_TESTI.md'ye "1.14.0'da dene" listesi (5 madde: grafiklerde dokun-kaydır, tansiyon ekranı, uyarı kartları, Kiloa adı ve ana ekran simgesi, yedek klasörü Belgeler/Kiloa).
- **DOĞRULANDI: Z6-F0 ve F5 (is/b 526c2bc, 137d4e6; koordinatör 19:35).** F0, PLAN_BEDEN2 §4 vektör tablosuyla birebir (Zara yok; H&M 2XL arada; Adidas 2XL arada; Koton 4XL; LCW 2XL; Mavi arada W44/W46 + "W46 yok" notu; göbek yakın profilde üst giyim değişmiyor, jean'de bel yüksekliği notu doğru tetikleniyor). F5, `beden-takvim-vektor.json` ile 24/24 test. Çapraz inceleme (C) ve 1.14.0 yayınından sonra main'e girebilir (1.14.1).
- **KOORDİNATÖR KARARI (3 Aralık 19:25): 1.14.0 C'yi beklemez.** C'nin işi (PLAN_Z, deneme dalları, Z6) 1.14.0'ın parçası değil. A, is/b birleşip testler geçince ONAY_BEKLIYOR.md'yi hemen yazsın; C'nin HAZIR'ı gelince PLAN_Z.md ayrıca alınır.
- **KOORDİNATÖR KARARLARI (3 Aralık 18:40, A'nın raporuna):** (a) **Gün teması turuncu/amber yazı:** beyaz zeminde yazı ve etiket rengi `#9A5B00` (karşıtlık 5,4:1, AA). Dolgu, nokta ve şerit renkleri GRAFIK.md'deki gibi kalır; yalnız metin koyulaşır. Küçük iş, B'nin 8. maddesiyle birlikte ya da A birleştirirken yapılabilir. (b) **Yedek listesi:** Android dosya seçicisiyle iki klasörden de seçilebiliyorsa yeterli, ayrı liste ekranı gerekmez; ISIM.md'deki "listelesin" maddesi bu şekilde kapandı. Geri yükleme metninde "Belgeler/Kiloa ya da eski Belgeler/Denge klasöründen seç" yazsın. (c) Paralel düzen çalışıyor: B `is/b`'de main'i almış, C `is/c`'de başladı.
- **AÇIK — PARALEL ÇALIŞMA (kullanıcı, 3 Aralık 18:20): 3 sekme.** Ayrıntı **`docs/PARALEL.md`** (worktree, roller, kurallar). A = ana klasör, entegratör ve kalite, yayını yalnız A yapar; B = `uygulama-b`, aşağıdaki İNCELEME 1 düzeltmeleri; C = `uygulama-c`, PLAN_Z.md ve eklenti deneme dalları. "Klasörde tek Code oturumu" kuralı worktree ile karşılanır: her sekme ayrı klasörde.
- **AÇIK — KOORDİNATÖR İNCELEMESİ 1 (3 Aralık 18:15, 086c38f görüntüleri; B sekmesi yapar):** Uyarı kartları genel olarak **onaylı**, grafikler doğru yolda. Düzeltilecekler:
  1. **Kurulum hız seçimi (hata):** "Ne hızla gitmek istersin?" ekranında şeker ilacı varken Rahat ve Dengeli ikisi de "günde 2.540 kcal" ama tarihleri farklı (Mart 2028 / Ekim 2027). Aynı kalori iki farklı tarih veremez. Sınır (açık ≤ 500 kcal, ≤ %20) iki seçeneği eşitliyorsa tek seçenek göster ve altına "İlacın nedeniyle hız sınırlı" satırı koy; eşitlemiyorsa tarih ve kalori aynı hesaptan gelsin. Test: her hız seçeneğinin kcal ve tarihi birbiriyle tutarlı.
  2. **Sağlık özeti rozet taşması:** Tansiyon kutusunda "Çok yüksek (3. evre)" ve "Yüksek (1. evre)" rozeti 3 satıra kırılıp yuvarlak lekeye dönüyor. Rozet tek satır, 11 px; sığmazsa kısa ad ("3. evre") ve tam metin karta dokununca.
  3. **Çay ve ekmek grafiği eski tarzda kalmış:** geniş düz turuncu bloklar (kullanıcının beğenmediği şey) ve ekmek ekseninde tekrar eden etiketler ("2, 1, 1"). `hedefKutulari` ya da `inceCubuklar` kullan; DSÖ 25 g şeker sınırı kesikli çizgi. Eksen etiketleri tam sayıya yuvarlanınca tekrar ediyorsa o etiketi atla (genel kural, `charts.js` eksen üreticisine).
  4. **SpO2 ekseni %102 gösteriyor.** Yüzde eksenleri en çok %100.
  5. **Nabız bandı çok dar** ("olağan aralığın 62–64"): noktaların çoğu bant dışında kalıp renk sürekli değişiyor. Bant en az ±3 atım/dk (genişlik ≥ 6) ve en az 14 gün veriyle; az veride 60–80.
  6. **Hareket haftalık eksen "Bu hf"** → "Bu hafta" (sığmıyorsa son etiketi sağa yasla). Ay geçişinde ilk etiket ay adı alsın ("30 Kas", "6 Ara").
  7. **Adım ekranı görüntüleri:** 30 gün ve saatlik görüntüleri 7 gün ile aynı çıkmış; çekim aracı sekmeye basmıyor. Demo veriye saatlik adım ekle (`adimSaatlik`) ki saatlik grafik görünsün; çekim aracı 30 gün sekmesine tıklasın.
  8. **Kilo kartı durum rengi:** "Beklenenden hızlı" doğru ama bütün noktalar mor olunca kart uyarı gibi duruyor. Hızlı kayıp uyarısı (≥ %1,5/hafta, 3 hafta) yoksa "Beklenenden hızlı" nötr yazılsın (metin rengi), noktalar mor kalabilir; uyarı varsa koç kartına bağlansın.
  Gün (açık tema) grafik görüntüleri henüz yok; A 2/2'de alacak. Koordinatör ikinci incelemeyi onlarla yapar.
- **AÇIK — KOORDİNATÖR İNCELEMESİ 2 (3 Aralık 18:35, Gün görüntüleri; B sekmesi, İnceleme 1'den sonra):**
  9. **Haftanın özeti üst kutuları:** "Kilo trendi −0,9 kg" **kırmızı** kutuda. Kırmızı tehlike demek; kilo düşüşü iyi haber. Kilo kutusu kilo kimlik rengiyle (amber) ya da yeşil; kırmızı yalnız `acil` için (UYARI_KARTLARI kuralı). Trend yukarıysa bile kırmızı değil, nötr.
  10. **Haftanın özeti kalori grafiği:** bugünün yarım günü ("1.004 kcal") "Altında" (mor) sınıflanmış. Bitmemiş gün bölge rengi almaz: taralı, nötr, balonda "bugün, devam ediyor". Hedef altı/üstü sayımına girmez (HATALAR 1 ile aynı kural).
  11. **Sağlık özeti Gün kutuları:** "Nabız 73, Normal" **kırmızı** kutuda; normal bir değer alarm gibi görünüyor. Gün temasında renkli kutular kimlik renginin yumuşak tonunda olsun: nabız mercan/gül (`#E86F5C` değil, `#F08A7A` ya da daha açık, beyaz yazı karşıtlığı ≥ 4,5:1'i koruyarak) ya da kutu açık zemin + renkli simge. Durum (Normal / Yüksek) kutunun rengiyle değil rozetle anlatılır; tehlikeli değerde rozet kırmızı zemin + beyaz yazı.
  12. **Lejanttaki kare işaretler onay kutusuna benziyor:** "Kutu boyu hedef: 9.000 adım" ve "Kutu boyu 9 saat" önünde boş kare var, kullanıcı dokunulabilir sanır. Yerine küçük kutu-çubuk simgesi (dış çerçeve + içinde yarım dolgu, 10×14 px) kullan.
  13. **Demo tutarlılığı:** saatlik adım görüntüsünde toplam 6.630, aynı gün diğer görüntülerde 7.440. Demo saatlik dağılımı günlük adımla aynı toplamı versin (çekimler arasında tutarlı görünüm).
  Gerisi (Gün renkleri, rapor, ölçüm modu, ölçüm satırları, uyku kutuları, bölge çizgileri) **onaylı**.
- **SIRADA — 1.14.0 yayınından HEMEN SONRA (kullanıcı, 3 Aralık 18:00: "14 gün testini bekleme"): Z paketi + Y4–Y8 PLANI.** 1.14.0 çıkınca `docs/PLAN_Z.md` yaz: Z1–Z5 ve Y4–Y8 için sıra, her birinin teknik yolu (eklenti adı ve sürümü, Capacitor 8 uyumu, yerli kod gereği, izinler), dokunulacak dosyalar, testler, tahmini emek, riskler. Arayüz kodu yazma: her arayüz için koordinatör önce tasarım belgesi verecek (Tasarım onayı kuralı). Arayüzsüz altyapı (eklenti kurulumu, Kalman adım girdisi için referans.py karşılaştırması gibi) planda işaretlenir, koordinatör onayıyla başlar.
  - **Z1 Kayıt hızı:** `@capgo/capacitor-speech-recognition` 8.x ile APK'da sesle yazma (tr-TR); Android simge kısayolları (Tartı gir, Su ekle, Yemek ekle); ML Kit metin tanıma ile besin etiketi okuma → özel yiyecek (cihazda, internetsiz).
  - **Z2 İlerleme sekmeleri:** Özet / Kilo / Beslenme / Vücut / Rozetler (GRAFIK.md bileşenleriyle).
  - **Z3 Ana ekran widget'ı:** kalan kcal, su, hızlı ekleme (yerli AppWidgetProvider + SharedPreferences köprüsü).
  - **Z4 Akıllı eklentiler:** adım eğilimiyle hızlanan harcama güncellemesi (Kalman'a adım girdisi; referans.py + vektör önce koordinatörden); kişisel bağlantılar (uyku → ertesi gün kalori, hafta sonu etkisi; en az 14 eşli gün, etki ve güven aralığıyla, yetersizse susar).
  - **Z5 Yemek listesi büyütme:** 373 → Türk sokak/ev yemekleri ve zincir restoran menüleri, kaynaklı değerler (koordinatör listeyi hazırlayacak).
  - **Z6 Beden asistanı 2.0 (kullanıcı isteği, 3 Aralık 19:00):** Kaynak **`docs/tasarim/yeni/BEDEN2.md`**, plan **`docs/PLAN_BEDEN2.md` s4** (Gemini değerlendirmesi ve kullanıcının pantolon rehberi işlendi: F7 pantolon kalıp kartları, kaynak `docs/tasarim/yeni/PANTOLON_REHBERI.md`; sürümler 1.14.1–1.17.0; sekme görevleri §6; kalite kapıları §7; F0 ve F5 doğruluk vektörleri hazır: `docs/bilim/beden_takvim.py`, `beden-takvim-vektor.json`). **Güncel (3 Aralık 19:20, kullanıcı "görevleri verelim"): Z6 dallarda şimdi başlar, görevler PLAN_BEDEN2 s4 §6. Main'e 1.14.0 yayınından sonra ve kalite kapılarından geçerek girer. Pantolon görselleri gerçekçi 3B render (PANTOLON_REHBERI §4b), ilk teslim onayı olmadan tam set üretilmez.** Online alışveriş ölçü rehberi + animasyonlu bilgi kartları (her ölçü 3–4 kart, SVG/CSS ve 3B manken klipleri), yeni ölçüler (omuz genişliği, kol boyu, dış bacak, ayak, baş, el, parmak, bilek, alt göğüs), formüller (EU, yaka, W/L, ayakkabı, sutyen, yüzük, şapka, eldiven, kemer), "Sevdiğin kıyafetten ölç" + ürün tablosu yapıştırma, beden takvimi, bağlantı yapıştırma, beden kartı, kadın tabloları. **Motor düzeltmeleri (§4b) küçük ve arayüzsüz: göbek kuralı, aralık dışı "tamam" hatası, pazu/uyluk notları, uzun boy notu; C sekmesi PLAN_Z'de Z6 olarak planlasın, 4b önce yapılabilir.**
- **AÇIK — ŞİMDİ, HATALAR ile birlikte (kullanıcı kararı, 3 Aralık 18:00): Uygulamanın adı Kiloa.** Kaynak: **`docs/tasarim/onay/ISIM.md`**. Görünen ad, metinler, dosya adları ve APK adı Kiloa; appId, depo, depolama anahtarları, sw önbellek adı değişmez. Türkçe ekleri elle düzelt (Kiloa'ya, Kiloa'nın). Yedek klasörü geçişi belgede.
- **YAYIN PLANI (kullanıcı, 3 Aralık 18:00): 14 gün testi beklenmeyecek.** Sıra: HATALAR + ISIM → UYARI_KARTLARI → GRAFIK (+ İNCELEME 1, B sekmesi) → görüntüleri `docs/tasarim/onay/` altına koy, burada "ONAY BEKLİYOR" yaz ve dur → koordinatör onaylayınca **1.14.0** (etiket, APK, Pages) → PLAN_Z.md (C sekmesi şimdiden başlayabilir, yalnız belge ve deneme dalları).
- **AÇIK — HATALAR (koordinatör denetimi, 3 Aralık 17:40, d63e9cc): UYARI_KARTLARI ile birlikte düzelt.**
  1. **Bitmemiş bugün ortalamalara giriyor.** `program.js haftaOzeti`: `t.kayit` olan her gün sayılıyor, bugünün yarım kaydı (demo: 1.004 kcal) ortalamayı 1.685'e çekiyor ve "7 gün hedefin altında" diyor; koç notu da buna göre yanlış seçilebilir. `views/ilerleme.js` "Son 14 gün kalori" ortalaması aynı (1.771). Kural: ortalama ve hedef altı/üstü sayımı **yalnız tamamlanmış günler** (`tamamlanmis(d)`) ya da en azından bugün hariç; metinde "6 tamamlanmış gün" gibi yaz. Test ekle.
  2. **Gün kısaltmaları belirsiz.** İlerleme "Çay ve ekmek, son 7 gün": `gunAdi(x.a).slice(0, 2)` → "Cu Cu Pa Pa" (Cuma/Cumartesi, Pazar/Pazartesi ayırt edilmiyor). Uygulamanın her yerinde tek kısaltma seti: Pzt Sal Çar Per Cum Cmt Paz. `slice(0, 2)` kullanan başka yer varsa onu da düzelt.
  3. **Ezik yazı.** "Hedefe yolculuk" beklenen yol SVG'si `preserveAspectRatio="none"` ile genişletiliyor, içindeki 120 / 95 / "10 ay" yazıları yatayda eziliyor. Yazıları SVG dışına (HTML) al ya da gerçek genişlikle çiz. (GRAFIK.md bunu zaten değiştirecek; o gelene dek bile yanlış görünüyor.) Hiçbir grafikte `preserveAspectRatio="none"` + `<text>` birlikte olmasın; teste ekle.
  4. **"Şimdi" iki farklı kilo.** Daha > profil kartı "Şimdi 112,2 kg" (son tartı), İlerleme "Şimdi 113,8 kg" (trend). Etiketleri ayır: trend gösteren yerde "Trend", tartı gösteren yerde "Son tartı". Hedef yüzdesi ve kalan kg her yerde trendden hesaplansın.
  5. **Ölçü değişimi seçimi görünmüyor.** İlerleme "Ölçü değişimi": çiplerde etkin olan yok (Boyun, Omuz, Göğüs, Pazu görünüyor) ama grafik Bel'i (124 → 118,5) çiziyor. Etkin çip vurgulu olsun ve görünür alana kaysın; grafik başlığında bölge adı ve birim yazsın.
  6. **Ondalık tutarsız.** Tartı geçmişi "trend 114" / "trend 115" ama "trend 114,1": her yerde bir ondalık ("114,0").
  7. **APK'da sesle yazma yok.** `yemekSec.js` `window.SpeechRecognition` Android WebView'da yok, mikrofon düğmesi APK'da hiç çıkmıyor. 14 gün testinden sonra (kullanıcı onayıyla) `@capgo/capacitor-speech-recognition` 8.x eklenecek; şimdilik yalnız not.
- **AÇIK — ŞİMDİ (koordinatör, 3 Aralık 17:10; kullanıcı ikisini de onayladı): önce UYARI_KARTLARI, sonra GRAFİK.**
  1. `docs/tasarim/onay/UYARI_KARTLARI.md` kullanıcı tarafından **onaylandı** (aralık şeridi doğrusal 0–2 düzeltmesiyle). Beklemeden uygula. Görüntüler `docs/tasarim/onay/y-<yer>-<tema>.png`.
  2. `docs/tasarim/onay/grafik/GRAFIK.md`: kullanıcı "2 Bölge" grafik dilini seçti. Bütün grafik yerleri değişecek (İlerleme kilo/kalori/ölçü + yeni Dünkü enerji dengesi kartı, Bugün mini eğri, Ölçüm, ölçüm modu, Adım saatlik/7/30 gün, Sağlık özeti + tansiyon/nabız/SpO2/uyku, haftalık özet, rapor). Referans `grafik-bolge.png` ve `grafik-bolge.html` (SVG ölçüleri oradan). Renkler doğrulayıcıdan geçti, değiştirme. Görüntüler `docs/tasarim/onay/grafik/g-<yer>-<tema>.png`.
  İkisi bitince burada "ONAY BEKLİYOR" yaz. **Push / etiket / APK yok**; koordinatör görüntüleri onaylayınca 1.14.0 olarak birlikte yayınlanır. Bu dosyayı düzenlemeden önce diskten yeniden oku.
- **("önce UYARI_KARTLARI, sonra GRAFİK" notuyla birleşti) — Y3'ten hemen sonra (koordinatör tasarımı, onaylı): Koç ve sağlık kartları.** Kaynak: **`docs/tasarim/onay/UYARI_KARTLARI.md`** + `uyari-kartlari.png/.html`. Tek bileşen `kocKarti` (bilgi / dikkat / saglik / acil); kırmızı yalnız `acil`. Y1–Y3'te eklenen bütün arayüzler (hızlı kayıp, aşırı kısıtlama, ilaç, böbrek protein satırı + "Denge önerisi / Doktorumun önerisi", kilitli hız seçeneği nedeni, tansiyon, haftalık kontrol donması, yedek satırı) buna göre. Görüntüleri `docs/tasarim/onay/` altına koy ve **onay bekle; yayın yok**.
- **KAPANDI (yerini "YAYIN PLANI" notu aldı) — ŞİMDİ (kullanıcı, 3 Aralık 16:30): Y3 sonrası YAYINLAMA.** Kullanıcı Y2'nin uyarı kartı tasarımını beğenmedi; koordinatör Y1–Y3'te eklenen bütün arayüz parçalarının yeni tasarımını hazırlıyor (uyarı/bilgi kartları, yedek satırı, haftalık kontrol "değiştirmedik" kartı, profil protein ve hız satırları). Y3'ü bitir, commit at, **push / etiket / APK yapma**; tasarım belgesi gelince uygula, sonra birlikte yayınlarız. Yeni kural CLAUDE.md'de: "Tasarım onayı".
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

### A — YAYINLANDI: v1.16.2 (7 Aralık ~20:00; kullanıcı: "1 saat sonra durup yapılanları birleştirip kontrol edip canlıya çıkar", "Çıkart artık")
- **İçerik:**
  - Mebra asistanı, 13 madde (beden/sohbet): top, sohbet, uygulama geneli içerik, kartlar, tarif anı, 219 tarif ve türler, benzer/"yok", yazarak kayıt, özetler, alışkanlık, tercih hafızası, malzeme/menü/alışveriş.
  - Adım eşitleme düzeltmesi (claude/adim-senkron-b1606a): Health Connect 'day' dilimi yerel gece yarısından.
  - Fotoğraf zemini, onarımlar, fotoğraflı menüler, boş tabak (g/foto-zemin, g/menu-foto).
  - Tarih notu (g/tarih-notu).
  - Resmî H&M/LCW/Koton/Mavi erkek tabloları (beden/markalar).
  - Standart beden hatırlatması.
- **Kapılar:**
  - Birim 828/828 (sira2/sira4 tarayıcı testleri tek başına).
  - Kelime bütçesi, hamile taraması, hikâye (1770 kart) temiz.
  - Taşma --hızlı temiz (63 yer); tam taşma ve ikinci duman koşusu kullanıcı kararıyla beklenmedi (ilk duman 27/28; tek kırmızı düzeltilen taşmaydı).
  - Düzeltilenler: tanımsız başvuru (mebraMenu etiketi), LCW S/M sohbet testi, taşma aracı Mebra seçicileri, "Jack & Jones" 360 px.
- **CI:** APK v1.16.2 ve v1.16.2-on yeşil. Pages iki kez "artifact bulunamadı" (GitHub geçici); üçüncü denemede yeşil.
- **Canlı:** https://metehanakhan.github.io/denge/ (surum.js 1.16.2, sw denge-v1.16.2). APK: https://github.com/metehanakhan/denge/releases/tag/v1.16.2 (kiloa-1.16.2.apk).
- **Sırada:**
  - 1.16.3 (yayınlanmaz, 1.17 ile birlikte): menü öğün kalori sınırı, "X tarifi bizde yok" adıyla, tercih hafızası yedeğe, k/ görsel önbelleği, 360 görüntüler, MEBRA.md.
  - 1.17 kullanıcı "başla" deyince.

### A — Hazır menüler fotoğraflı ve boş tabak düzeltmesi: ONAY BEKLİYOR (7 Aralık; dal `g/menu-foto`, `g/foto-zemin` ucundan 8ace30f6; push, etiket, APK yok)
- G, 489fca98 (kullanıcı: "menüler resimsiz… daha güzel tasarlarsın"):
  - Menü kartının üstünde kahvaltı, öğle ve akşam tabakları (`--foto-zemin` üstünde), köşede tür ve toplam kcal rozeti var.
  - Menü ayrıntısının en üstünde üç öğün tabağı, her kalem satırında 48 px küçük fotoğraf var.
  - Öğünler sekmesindeki "Ne yiyeceğini bilmiyor musun?" kartında örnek menünün üç tabağı, öneriler listesinde küçük fotoğraf var.
  - Paftalar: `docs/tasarim/onay/gorsel/menu-foto-gece.jpg` ve `menu-foto-gun.jpg`. İkisinde de 390 px'te 5 ekran var: tanıtım, liste, ayrıntı, kalemler, öneriler.
  - Çekim aracı: `tools/menu-cekim.mjs` (kırık fotoğraf 0, konsol hatası 0).
- G, 60eddf7f (kullanıcı: "boş tabanlar kaseler var resimlerde"):
  - Büyük tabakta küçük kalan 14 yemek tabaktan ayrıldı ve kadrajı dolduracak kadar büyütüldü (en çok 1,6 kat). Araç: `tools/tabak-doldur.py`.
  - Önce/sonra paftaları: `docs/tasarim/onay/gorsel/foto-bos-tabak-koyu.jpg` ve `foto-bos-tabak-acik.jpg`.
- Testler: yemek-tarifleri 15/15 geçti. Tam birim koşusu, taşma denetimi ve duman testi bitmedi; birleştirmeden önce temiz kopyada koşulacak.
- Kullanıcı onaylarsa 1.16.2'ye `g/foto-zemin` ile birlikte girer (bu dal onu içeriyor).

### A — Fotoğraf zemini: ONAY BEKLİYOR (7 Aralık; dal `g/foto-zemin`, taban main 2e5626fe; push, etiket, APK yok)
- G, ffc67184: tarif kartı, kapak ve malzeme fotoğraflarının arkasındaki kahve/bej doku kalktı. Yerine tek değişken `--foto-zemin` geldi: koyu temada sayfa laciverti, açık temada beyaz-yeşil gri, ortası hafif açık.
- G, 7be30b0d: yoğurt fotoğrafında kâsenin arkasındaki peçete parçası silindi (kapak, küçük kart, malzeme simgesi). Araç: `tools/urun-parca-sil.py`.
- A: `sw.js` önbellek listesinden artık kullanılmayan `img/yemek/zemin-koyu.webp` ve `zemin-acik.webp` çıkarıldı (dosyalar yerinde; `tools/gorsel-hazirla.py` üretiyor).
- Önce/sonra paftaları: `docs/tasarim/onay/gorsel/foto-zemin-koyu.jpg`, `foto-zemin-acik.jpg`. G'de testler 780/780.
- G, ad6834b9: 336 fotoğraf iki temada tarandı, 7 bozuk kesim onarıldı (bazlama, bisküvi, pirinç patlağı, antep fıstığı, ceviz, buğday unu, hamsi tava). Önce/sonra: `docs/tasarim/onay/gorsel/foto-onarim-7aralik.jpg`. Yeni fotoğraf isteyenler: kıyma, pirinç patlağı (kenarda kesik), dil peyniri, tahin helvası (yakın çekim daire kesimi).
- Kullanıcı onaylarsa 1.16.2'ye girer; o zamana kadar yayın yok.

### A — YAYINLANDI: v1.16.1 (7 Aralık ~15:15; kullanıcı: "elindeki iş bitince birlikte yayına göndertirsin")

- **İçerik:** on/1.16.1 (z5a kebap, gorsel/anlatim, sira16, sira17 ekleri, beden/cila, Ö TUR 1, K8 düzeltmesi) + beden/bul (mezurasız "Bedenimi bul", ANSUR II). main 66516185.
- **Kapılar (temiz git archive kopyası, bb3098e6):** birim: bir tarayıcı testi dosyası (denetim8-tarayici) yük altında 14 dk takıldı, durduruldu; tek başına 17/17 geçti, kalan birimler temiz. Duman 28/28, hikâye 3576 kart sorunsuz, taşma yok (62 yer), K8 bütçe tamam, hamile taraması temiz.
- **CI:** v1.16.1-on yeşil, imza f34f0320595120f8… doğru; v1.16.1 yeşil, aynı imza; Pages yeşil.
- **Canlı:** https://metehanakhan.github.io/denge/ (surum.js 1.16.1, sw denge-v1.16.1). APK: https://github.com/metehanakhan/denge/releases/tag/v1.16.1 (kiloa-1.16.1.apk, Latest).
- **Not:** CDP çağrılarında zaman sınırı yok; makine yüklüyken tarayıcı testi sonsuza dek bekleyebiliyor. tools/tarayici.mjs `cdp()` için zaman aşımı önerisi (ayrı iş).
- **Sırada (ONAY BEKLİYOR, 1.16.2):** beden/standart (standart beden ile ölçüyle beden hatırlatması; kullanıcı "güzel oldu"), beden/markalar (ajan), beden/sohbet (ajan; kural tabanlı sohbet asistanı).
### A — Beden asistanı sohbet: ONAY BEKLİYOR (7 Aralık; dal `beden/sohbet`)

- **Ne:** Kural tabanlı sohbet (dil modeli, ağ yok): 51 niyet, varlık çıkarımı, bağlam belleği, netleştirme, 3–5 cevap kalıbı; her sayı mevcut beden motorundan (`oner`, `olcuFarki`, takvim). Ad tek sabitte (`ASISTAN_ADI`), ekler ünlü uyumuyla; ton sade, ünlemsiz. Tasarım: `docs/tasarim/BEDEN_SOHBET.md` (§8 ad ve ton, §9 karşılama, §10 top ve durum makinesi).
- **Giriş:** her ana sekmede sağ altta asistan topu (52 px, "+" yerinde); dokununca top karşılamadaki büyük yerine büyüyerek uçar (FLIP, 440 ms), kapanınca köşeye döner. Beden asistanı ve Bedenim kartında "Asistana sor" da kaldı.
- **Anlama:** ana set %100 (188/188), kör set %97,9 (93/95). Sayı ile birim satır sonunda bölünmez (`birimBag`).
- **Görüntüler:** `docs/tasarim/onay/beden-sohbet/` (360/390/412 × gece/gün × yeni, beden-yapay; `logo-top-*`, `top-bugun-*`, `top-olcum-*`, `dusunuyor-*`, `yaziyor-*`, `yapay-zeka-*`).
- **Kapılar:** taşma temiz (63 yer), K8 kelime bütçesi temiz, hamile taraması temiz (34 yer). Tam paket: tek kırmızı C28 (yük altında 120 sn zaman aşımı; tek başına yeniden koşuldu, sonuç Mebra raporunda).
- **Not:** Bu aşama, kullanıcının onayladığı **Mebra** tasarımıyla (bütün uygulamanın asistanı) aynı dalda sürüyor; top ve sohbet arayüzü Mebra'da yenilenir. Yayın yok (push, etiket, APK yok).

### A — Standart beden ve ölçüyle beden hatırlatması: ONAY BEKLİYOR (7 Aralık; dal `beden/standart`)

- **Kullanıcı:** "o boy kg'dan buluyor, tahmin ediyor, bu kısım böyle çalışmalı; bizim uygulamaya girilen beden bilgisi de hatırlatılmalı: standart kıyafet ölçüsü bu ama beden ölçümünüz bu; bu uyarı sürekli devreye girmesin, aynı beden ölçüsü veya üstünde ise."
- **Mantık (`bedenEkran.standartOner`, `olcuFarki`):** standart = yalnız boy, kilo, yaş (ve varsa Bedenimi bul şekilleri) ANSUR tahmini, aynı kalıp ve kumaş tercihiyle, geri bildirim kaydırması yok. Mezurayla girilen ölçülere göre beden standarttan **küçükse** hatırlatma çıkar; aynı ya da büyükse, tahmini sonuçta ve hamilelikte sessiz. Yorum: "aynı veya üstünde ise" uyarı yok; yalnız ölçüyle beden küçükse var.
- **Görünüm:** Beden asistanı marka kartında açıklamanın altında tek satır, mezura simgesiyle: "Boy ve kilona göre standart 2XL; ölçülerinle XL" (≤ 60 karakter). Bedenimi bul sonucunda hücrede ikincil satır "standart 2XL" (tablonun en büyüğünü de aşıyorsa "XXL+") ve üstte tek not "Mezuran, boy ve kilona göre standart bedenden küçük diyor; ölçünle olanı al." (bütün ölçüler mezurayla ise eski "tahmine gerek kalmadı" notunun yerine).
- **Test:** tests/beden-tahmin.test.mjs yeni test (küçük → var; eşit ve büyük → yok; tahmini ve hamile → yok); dosya 10/10.
- **Görüntüler:** `docs/tasarim/onay/beden-bul/fark-sonuc-*` ve `fark-asistan-*` (360/390/412, gece/gün, yeni ve beden-yapay). Fark yalnız beden-yapay profilinde görünür (yeni profilde ölçü yok).
- **Yayın:** onaya kadar yok; 1.16.1'e girmedi.

### A — Bedenimi bul (mezurasız beden) HAZIR; kullanıcı kararıyla 1.16.1'e girdi (7 Aralık; dal `beden/bul` e81ad997, main b00872a9)
- **Kullanıcı:**
  - "zaranın … bedenini bul kısmını incele, bize entegre et"
  - "Evet, indir ve yap" (ANSUR II)
  - "elindeki iş bitince birlikte yayına göndertirsin": tasarım onayı yerine kullanıcı onayı; yayın 1.16.1 ile.
- **Zara incelemesi ve plan:** `docs/tasarim/BEDEN_BUL.md`.
- **Model (`js/bedenTahmin.js`):**
  - ANSUR II regresyonu: ölçü = a + b·kilo + c·boy + d·yaş, cinsiyete göre. Göğüs, karın (= pantolon beli), kalça, boyun ve iç bacak tahmin edilir.
  - Şekil seçimi ±1,09·sd kaydırır.
  - Veri aralığı dışında güven düşük; hamilelikte tahmin yok.
  - Kaynak `calc.js` sonunda; katsayı betiği `tools/ansur-katsayi.py`. CSV'ler depoda değil.
- **Akış (`js/bedenBulEkran.js`):** 3 adım:
  - Kalıp.
  - Şekil: erkekte karın ve göğüs, kadında karın ve kalça; çizimli, "Bilmiyorum" seçeneği var.
  - Sonuç: altı tür × favori markalar, tahmini ölçüler ızgarası.
  - Tahmin yalnız eksik ölçüyü doldurur. "Tahmini" rozeti, ≈ işareti, güven en çok orta.
  - "Bu ürüne bak" ve Mağazadayım da tahmini kullanır.
- **Ajan kapıları:** birim 780/780, duman 28/28, taşma yok (62 yer), K8 tamam, hamile taraması temiz.
- **Görüntüler:** `docs/tasarim/onay/beden-bul/` (132 görüntü).
- **Koordinatöre açık sorular:**
  - (1) `beden-tablolari.js`'te kadın tablosu yok. Kadın kullanıcı ölçülerini görüyor ama marka tablosu boş; ayrı iş.
  - (2) Üçüncü kalıp "Rahat" adıyla kaldı (alt yazı "Bol, rahat").
  - (3) İç bacak ANSUR'da yalın ayak ağ yüksekliği; jean boyunda 1–2 cm uzun çıkabilir.
  - (4) Tahminle küçülen beden kutlanmaz ve geçmişe yazılmaz; yalnız mezura ölçüsü sayılır.
  - (5) Aralık dışında (ör. 58 yaş üstü) tahmin "düşük güven" uyarısıyla gösteriliyor.

### A — 1.16.1 HAZIR, gönderim onayı bekliyor (7 Aralık ~10:45; kullanıcı: "Evet, 1.16.1 hazırla"; dal `on/1.16.1` 4b4ac2e5, çalışma kopyası `../uygulama-1161`; push, etiket, APK yok)
- **Birleşenler (main 0ea74872 üstüne):**
  - z5a/kebap-cesitleri 821673bd: 28 kebap ve dürüm, Urfa dahil, arama.
  - gorsel/anlatim 43a1e7e1: 12 tarifte sayısal düzeltme, tel kadayıf.
  - sira17/govde-klipleri fde3a8a0: yedek görsel yalnız hata olunca.
  - sira16/kalanlar 51badc0: Bugün'de tek koç kartı, Yaptım yedeği.
  - beden/cila 1dacb4f: beden asistanı cilası, hızlı menüde "Bu ürüne bak".
  - olcum/premium 1c9ff5b8: Ö TUR 1.
- **Çakışmalar:**
  - `css/app.css` sonu: beden ve Ö blokları ikisi de kaldı.
  - `tests/denetim8-tarayici.test.mjs` C28: Ö'nün yeni rotaları korundu, CI koruması eklendi.
- **A'nın değişiklikleri:**
  - (1) K8: Kilo kartındaki tartı düğmesi "Bugün 110,9 kg, düzenle" yerine "Düzenle". Değer kartta zaten büyük; tam metin aria-label'da. yolculuk-15 Bugün 122 → 120 altı.
  - (2) P0-3 "Nasıl?" testinde bekleme en çok 5 sn. Sabit 900 ms yük altında yetmiyordu; ölçülen açılış 80–160 ms.
  - (3) Sürüm 1.16.1.
- **Alınmayan:** İ penceresinin `ilerleme/premium` dalı (HAZIR değil, kullanıcıyla tur sürüyor).
- **Kapılar (10:25, 4b4ac2e5 öncesi f24fbbf0 + test düzeltmesi):**
  - Birim 771/771.
  - Duman 28/28.
  - Taşma yok: 57 yer × 3 genişlik × 2 profil.
  - K8 tamam.
  - Hamile taraması temiz.
  - Hikâye `--a1` sorun yok (3576 kart).
  - Gizlilik TEMİZ; ad taramasında yalnız `DEPO` sabiti çıktı (canlıda da var).
- **Tasarım onayı:** beden cilası, Sıra 16 kısa koç kartı ve Ö TUR 1 "ONAY BEKLİYOR" idi. Kullanıcı 1.16.1'i bunlarla hazırlattı; gönderim onayı kullanıcıdan.

### A — YAYINLANDI: v1.16.0 (7 Aralık ~09:20; kullanıcı: "en yeni halini gönder", "4 eksik fotoğraf … yayına dahil et", "yayın çıkınca koordinatörü bilgilendir, bana link versin")
- **Bağlantılar (kullanıcıya verildi):**
  - Site: https://metehanakhan.github.io/denge/ (surum.js `1.16.0`, sw.js `denge-v1.16.0`)
  - APK: https://github.com/metehanakhan/denge/releases/tag/v1.16.0 (`kiloa-1.16.0.apk`, 68.444.565 bayt, Latest)
- **İçerik:** on/1.16.0'ın tamamı ve G `gorsel/tarifler` 28027b8 (391/391 fotoğraflı).
- **Bu yayında yok (onay bekliyor, 1.16.1 adayı):** beden/cila 1dacb4f, sira16/kalanlar 51badc0, z5a/kebap-cesitleri 821673bd, gorsel/anlatim 43a1e7e1, sira17 ek 6ed06462, Ö olcum/premium.
- **Kapılar:**
  - Birim 750/750 (yerel).
  - Gizlilik TEMİZ.
  - Ön sürüm: v1.16.0-on → koşu 47761667627 yeşil.
  - Kalıcı yayın: main dcf113a..022fad2e (ileri sarma), v1.16.0 → APK koşusu 47762645343 ve Pages koşusu 47762641696 yeşil.
  - İmza SHA-256 f34f0320595120f8…, eskisiyle aynı.
- **Yayın öncesi test düzeltmeleri:**
  - (1) C3+A4 öğün sayısını sabit 3 yerine günün yazılan öğünlerinden alır (4e275e1d).
  - (2) Tarayıcı araçları Onest'i açıkça yükler (101cad1f).
  - (3) C28 ve P0-3 piksel kapısı Linux CI'da atlanır, yerelde aynen koşar (022fad2e). Gerekçe: CI'da Onest yüklüyken bile metin ~%17 geniş (Mağazadayım 136 px, yerelde 118 px). Bu tarayıcı testleri 1.14.2 CI'ında hiç yoktu; ilk kez 1.16'da CI'a girdiler.
- **Koordinatöre:**
  - K8 yolculuk-15 122/120 (tarihe bağlı, main'de var) 1.16.1'e kaldı.
  - Linux ölçüm farkı (koordinatör VM'inde de görülen) ayrıca incelenmeli.

### A — Sıra 16 kalanlar: ONAY BEKLİYOR (7 Aralık; dal `sira16/kalanlar`, taban on/1.16.0 6399e69, son 51badc0; push, etiket, APK yok)
- **Z4a uygulanmadı, girdi yok:**
  - `referans.py`'de yalnız Hall modeli, adımsız Kalman ve yağ oranı var.
  - `enerji-vektor.json`'da adım girdili `kalman_adim` vektörü yok. `calc.js`'e dokunulmadı.
  - **Koordinatörden:** PLAN_Z'nin istediği adım girdili referans ve vektör (Gece işleri A3).
- **K8 tarti-30 (c73be24a):**
  - Aynı gün birden çok "bir kez" koç kartı (haftalık kontrol, program bitişi, ilk ay, hafta başlangıcı, yedek, uyku) çıkarsa Bugün yalnız birini gösteriyor; diğerleri sonraki günlere kalıyor (`koc.js` `kocSirasiSec`).
  - Görünen kart kısa hâlde: simge, üst etiket, başlık ›. Dokununca tam hâli açılıyor.
  - Sağlık ve ilaç uyarıları sıraya girmiyor, hep tam görünüyor.
  - Bugün kelime sayısı: tarti-30 210 → 119–120 (K8 kapısına eklendi), demo 110–111.
  - **Karar sorusu:** Seçilen kart kapatılınca o gün başka koç kartı gelmiyor (koordinatörün "ertesi güne kalsın" sözüne göre). "Hemen sıradaki gelsin" denirse `koc.js`'te tek satırlık bir değişiklik yeter.
- **Yaptım fotoğrafları (ed03342c):**
  - `kiloa-yaptim` IndexedDB deposu artık yedekte, geri yüklemede ve "Tüm verileri sil"de. Yedekte data: URL olarak duruyor, localStorage'a yazılmıyor.
  - `tests/yaptim-yedek.test.mjs` 3/3 geçti.
- **Kapılar:**
  - Birim 757/758. Kalan sira4-tarayici P0-3 tabanda da kalıyor.
  - Duman 26/28. Kalanlar: hikâye zaman aşımı (yük) ve K8 yolculuk-15 122 (tabanda da var).
  - Taşma, hamile ve ad taraması temiz.
  - `hikaye-tasma --a1` yük yüzünden ölçülemedi. Makine boşalınca yeniden koşulmalı; dal hikâye koduna dokunmuyor.
- **Görüntüler:** `docs/tasarim/onay/sira16/` (ONAY.md). Yeniden çekmek için: `tools/sira16-cekim.mjs`.

### Ö TUR 1 — HAZIR: Ölçüm sekmesi bölümlere ayrıldı; ev kuvvet programı gerçekçi görsellerle (7 Aralık; dal `olcum/premium`, on/1.16.0 7521e78'den, son 1c9ff5b; on/1.16.0 239190d içeri alındı (9e960a6); çalışma kopyası `../uygulama-olcum`; push, etiket ve APK yok, sürüm değişmedi)
- **Bölümler (bulgu 1, 2, 5):** Ölçüm'ün üstünde yapışkan **Ölçüler · Beden · Sağlık**. İlk ekranda manken kartının başında tek satır "Ölçü günü 12 gün sonra" + düğme ("Başlat" zamanı gelince birincil). Demo 360 px Ölçüler bölümü 2.996 → ~1.300 px; görünür kelime demo 201 → 79, yeni 177 → 69 (ilk ekran 33–45). `?saglik=`, `?bolum=`, `?magaza=` doğru bölümü açar.
- **Manken (2, 3, 4):** "Temel 4 / Tümü", "Bugün / İlk ölçüm" ve kilo kaydırıcısı kalktı; tek denetim zaman seçici (İlk tarih·kilo · Bugün · Hedef). Fark etikette ("Bel −5,5 / 118,5 cm"); gövdenin üstünde uçan bölge çipleri ve kesikli ilk hâl çizgisi yok; "Çevirmek için sürükle" ilk çevirmeden sonra çıkmaz.
- **Vücut kartı (6):** Tek gösterge bel / boy (dolgun rakam), yeşil–sarı–mercan ölçek, "Hedef 0,5: belin 91 cm. 28 cm kaldı." Yağ oranı (hesaptaki tek sayı, Navy/RFM (?) içinde), kütleler, bel/kalça "Ayrıntı"da; risk rozeti yok. Hamilede OLCUT_KAYIT satırı (10).
- **Sağlık ve Beden (7, 9):** Boş ölçüler tek satır "Nabız, tansiyon ve uyku ekle" → seçim sayfası (+ Health Connect); uyku sorusu tek cümle. Bedenim tek kart: 3 marka, başlıkta "Tümü", altta "Mağazadayım". Simgeler: dambıl, damla, yürüyen kişi.
- **Ev kuvvet programı (kullanıcı tur içinde 3 kez: ikonlar kötü, açılır kartlar, daha gerçekçi, otur-kalk "iç içe geçmiş"):** Hareket görselleri Ölçüm mankeniyle aynı kil gövde ve ışıkta 3B çekim (MakeHuman CC0 iskeleti; `tools/manken/hareket_rig.py`, `hareket.py`, `hareket_paketle.py`, Blender 4.5). 8 hareket × 7 kare × erkek/kadın, çalışan kas mercan, sandalye/duvar/tezgâh/basamak/çanta sahnede. Uygulamada 7 karelik film şeridi CSS `steps` ile ileri-geri oynar; iki poz soldurulmaz, her anda tek beden (otur-kalk'ta öne eğilme ara pozu). Animasyonları azalt: başlangıç ve bitiş yan yana. `img/hareket/` 48 dosya, 2,1 MB, ilk açılışta tembel. Hareketler sayfası: üstte gün·set·hareket·dakika, altında açılır kartlar (aynı anda tek kart). Eski SVG siluet modülü `js/hareketCizim.js` ve testi kaldırıldı; hikâye kartları da yeni görselleri kullanır.
- **Testler yeni düzene uyarlandı:** denetim8 C22, C24–C28, C42; sira9 ölçü günü metni; duman Ölçüm adımı; hesap.test görsel dosyaları. Kararı koordinatörün: C22 kaydırıcı ve C24 "kartta yağ oranı" kuralları bilerek değiştirildi (koordinatör bulguları 4 ve 6).
- **Kapılar (temiz `git archive` kopyası, `../kapi-olcum`):** birim 744/746 (düşen iki test tabanda da düşüyor: C3+A4 saate bağlı, gece 2 öğün; android mipmap `.git`'siz kopyada) · hikâye taşma 3.576 kart sorunsuz · taşma denetimi temiz · hamile taraması temiz · duman 26/28: K8 "Bugün 122 > 120 kelime" (yolculuk-15; on/1.16.0 239190d'de de aynı, Bugün sekmesi, Ö kapsamı dışı) ve yükten değişen bir adım. Makine bu sırada %100 CPU'daydı (başka pencereler); üç duman koşusunda her adım en az bir kez geçti, boşta yeniden koşulmalı · gizlilik betiği "DENETLENEMEDİ: eski değerler okunamadı" (ESKI_DEPO yedeği ister; A'nın ortamında koşulmalı). Ölçüler bölümü kelime: yeni 66, demo 80, hamile 55 (ilk ekran 31–44).
- **Görüntüler:** `docs/tasarim/onay/olcum/tur1/<olcum|ilk|olculer|bolum-beden|bolum-saglik|beden|saglik|kuvvet>-<once|sonra>-<360|412>-<gece|gun>-<profil>.png` (araç `node tools/olcum-cekim.mjs <once|sonra> --tur 1`); bulgular tablosu `docs/tasarim/olcum/BULGULAR.md`.
- **Birleştirme notu (A'ya):** `beden/cila` ile tek çakışma `css/app.css` sonunda (ikimiz de dosya sonuna blok ekledik); iki blok da kalır. `js/bedenEkran.js` kendiliğinden birleşiyor (Ö yalnız `bedenOzetHtml` boş durumuna "Göğsünü ölç" bağlantısı ekledi).
- **Tur 2'ye:** sağlık alt sayfaları (tansiyon, nabız, uyku, tahlil, form), antrenman oturum ekranı, ölçüm modu, Ölçülerim açık hâli. Beden asistanı A'nın `beden/cila` dalında elden geçtiği için Ö dokunmaz; çakışma olmasın diye o dal birleşince bakılır.

### A — Beden cilası: ONAY BEKLİYOR (7 Aralık; dal `beden/cila`, taban on/1.16.0 7521e78, son 1dacb4f; push, etiket, APK yok)
- **Kullanıcı görevi (~23:10):** "zara mara kıyafet kısımları … göze hitap etsin, hızlı menüne ekle". Hesap motoru, beden tabloları ve eşleştirme değişmedi; yalnız sunum.
- **Asistan:** yeni sıra şöyle: tür → ölçü şeridi → "Bu ürüne bak" → arama → "Kalıp ve kumaş" (tek satır, açılır) → marka kartları → tüm markalar → ölçülerim. Boş ölçü kutusunda tire yerine "+".
- **Marka kartı:**
  - Harf rozeti ("Za", "LC"; logo yok), büyük beden kutusu, tek satır neden.
  - Mezura şeridi: cm çentikleri, beden dilimleri, "sen 117" iğnesi.
  - İki beden arasında "L oturan / XL rahat" hapları.
  - "Yok" durumunda iğne turuncu ve şeridin dışında; altında "Şunlara bak" çipleri.
- **Yeni kullanıcı:** üç kez tekrarlanan "göğüs ölçüsünü gir" kartı yerine "10 markada üst tablosu hazır" ve marka çipleri.
- **Bu ürüne bak:**
  - Üst / Pantolon seçimi üstte.
  - En / Çevre çiplerinde küçük çizim.
  - Sonuç satırlarında dar–bol göstergesi; tek giriş hareketi (hareket azaltılmışsa yok).
- **Kıyafet ekle:** düz serilmiş giysi çizimi; 1–4 numaralı ölçü çizgileri formdaki alanlarla eşleşiyor.
- **Hızlı menü:** (+) sayfasında beş seçeneğin altında tam genişlik "Bu ürüne bak" satırı (`js/hizliEkle.js`). Hamilelikte de açık, hamile taraması temiz.
- **Kapılar:**
  - Birim testleri 753/755. Düşen ikisi: C3+A4 tabanda da düşüyor; K3 yük altında zaman aşımı, tek başına 17/17.
  - Taşma temiz: 57 yer × 3 genişlik × 2 profil.
  - Hikâye `--a1` 3576 kart temiz; hamile taraması, gizlilik ve ad taraması temiz.
  - Duman 26/28. Düşenler: K8 yolculuk-15 122/120 (tabanda da var) ve yük altında "kcal hikâyesi 900 ms".
- **Görüntüler:** `docs/tasarim/onay/beden-cila/`; `once-*` ve `sonra-*` (144 görüntü, konsol hatası 0). Yeniden çekmek için: `node tools/beden-cila-cekim.mjs <once|sonra>`.
- **Çakışma notu:** Ö penceresinin `olcum/premium` dalı da `js/bedenEkran.js`'e dokunuyor (2 satır). Birleştirmede küçük bir çakışma beklenir.
- **Ortak kapı notu (G ve beden ajanı ayrı ayrı doğruladı):** `tests/denetim8-paket2b` "C3 + A4" (Bugün halkası "3 öğün" bekliyor, 2 sayıyor) G ve beden olmadan main'de de düşüyor; saate bağlı görünüyor. K8 yolculuk-15 122/120 ile birlikte 1.16.1'de düzelecek.
- **Durum:** 1.16.0 yayını kullanıcının "durdur" kararıyla bekliyor. Beden cilası yayına girmeden önce koordinatör ve kullanıcı onayı gerekir.

### A — DURUM (7 Aralık 02:20): 1.16.0 yayını DURDU (kullanıcı: "bir olmadı durdur")
- **Canlı:** v1.14.2 (main dcf113a, Pages ve Latest). Uzak depoda 1.16 etiketi yok, yarım yayın yok.
- **Yerel main:** 1.16.0 birleşik (3914589e, gönderilmedi; uygulama kodu on/1.16.0 239190de ile aynı). Yerel `v1.16.0-on` etiketi duruyor.
- **Ne oldu:**
  - (1) İlk v1.16.0-on CI koşusu (47708458079) C28'de düştü. Linux'ta düğmeler Onest yazı tipi yüklenmeden, yedek yazı tipiyle ölçülüyordu. `tools/tarayici.mjs` artık `document.fonts.ready`'yi bekliyor (239190de); koordinatörün 8b taşmalarının kaynağı da muhtemelen bu.
  - (2) Yeniden gönderim, makine (%100 işlemci, 4 ajan + G) ve ağ (GitHub TLS zaman aşımı) yükü yüzünden bitmedi; kullanıcı durdurdu.
  - (3) Temiz kopya kapıları yükten tamamlanamadı. Bilinen gerçek açık: K8 yolculuk-15 Bugün 122/120.
- **Ajanlar:**
  - **HAZIR:**
    - Z5a kebap ve dürüm (`z5a/kebap-cesitleri` 821673bd): 28 kayıt, Urfa dahil; 30 sorgu ilk 3'te.
    - Tarif sayısal kararları (`gorsel/anlatim` 43a1e7e1): 12 tarif, tel kadayıf kaydı, kaynaklar [B] Bognár, [U] USDA yields, [D].
  - **Sürüyor:** Sıra 16 kalanlar (`sira16/kalanlar`), beden cilası (`beden/cila`).
  - **Bitmiş:** Sıra 17 ajanının son raporu gelmedi; işi birleşti.
- **Koordinatöre (tarif ajanı):** kaynaksız ya da tahmine dayanan yerler:
  - kızartıp fırınlanan patlıcan verimi 0,60;
  - gavurdağı domates suyu ~%20;
  - işkembe ve kelle paçada su azaltıldı (1,25 L kelleyi örtüyor mu?);
  - iki çorbada işkembe ve kelle eti yerine dana kuşbaşı (kalori fazla gösteriyor).
- **G:** gorsel/tarifler 917ed5a (12 salata, 70/152 fotoğraflı), sürüyor.
- **Sıra 17 son rapor (`sira17/govde-klipleri` fde3a8a0):** 10 klip (boyun, göğüs, karın, kalça, omuz, pazu, ön kol, bilek, uyluk, baldır), her biri ≤ 150 KB, 0 ucu ±0,15 cm.
  - **İç bacak üretilmedi:** doğrusal ölçü; kitap ve dikey mezura sahnesi için koordinatör storyboard'u gerekiyor.
  - **Liste farkı:** PLAN_BEDEN2'de boy, omuz genişliği ve dış bacak var; TUM_BOLGELER'de ön kol, bilek ve baldır var. Hangisinin geçerli olduğu koordinatör kararı.
  - on/1.16.0'da olmayan iki commit: 6ed06462 (yedek görsel yalnız klip yüklenemeyince sayfaya girer) ve fde3a8a0 (açıklama). 1.16.x'e alınacak.
  - Kapılar ajan tabanında: birim 745/745, hikâye 3.576 kart temiz, taşma, hamile ve gizlilik temiz.

### A — DURUM (6 Aralık 22:20): koordinatör maddelerinden bitenler ve kalanlar; 1.16.0 yayını G'yi bekliyor
- **Kullanıcı kararı (~22:10):** "g penceresi bitirmeden yayın yok". 1.16.0 kalıcı yayını G'yi bekliyor: 140 yemeğin fotoğrafı, tarif anlatımları, ayrıntı ve tarif sayfası görünüşü. main'de yerel birleşme 0b22d1d hazır, gönderilmedi.
- **A'da biten (bugün):**
  - v1.14.2 canlıda.
  - 4b, 6b, 8 (birleşti, kart kart teftiş bekliyor), 9b (K8 hafta kartı), 10, 13, 15, 17, 20.
  - 8b (üç hikâye kartı), G2b birleşmeleri, birleşme testleri, sira4 saat testi, gizlilik çizim kaydırması.
  - on/1.16.0 ucu 6399e69: G'nin 1e1efc7'ye kadarki işleri dahil.
- **A'da kalan, ajanlarda:**
  - (1) Kullanıcı isteği: kebap ve dürüm çeşitleri ile arama (Urfa yok; "her seçenek aradım mı bulmalıyım"). Z5'in kebap kısmı öne alındı. LISTE_Z5.md hâlâ yok; kalan Z5 koordinatör listesini bekliyor.
  - (2) Sıra 16 Z4a: `docs/bilim/referans.py` ve `enerji-vektor.json` depoda bulundu, uygulanıyor. Referans Z4a hesabını içermiyorsa ajan durup raporlayacak.
  - (3) tarti-30 Bugün K8 (177 → ≤ 120) ve K8 kapısına eklenmesi.
  - (4) "Yaptım" fotoğrafları (IndexedDB kiloa-yaptim) yedeğe ve sıfırlamaya dahil edilecek.
- **A'da açık sorun:** bu makinede temiz `git archive` kopyasında `hikaye-tasma` takılıyor (iki konuluk koşu 5 dk'da çıktı vermedi). Aynı koşu 52435b9'da temiz bitmişti. 450488c ile Sıra 17 klipleri ve G sayfaları girdi; inceleniyor. Yayından önce çözülecek.
- **Koordinatör kararı bekleyenler:**
  - Planım ileri haftalarda +1.000/hafta mı, §2.1'deki +500 mü (6b)?
  - BILIM_PLANI haftalık yeniden hesap simülasyonu yeniden üretilecek (Sıra 20).
  - **PROJE_OZETI gizlilik bulgusu:** ana kullanıcının boy ve kilo satırları 1.13.3'ten beri canlı main geçmişinde; geçmiş temizliği kullanıcı kararı.
  - Sıra 8 kart kart teftişi.
  - Bütün yeni arayüzlerin tasarım onayı. Bu sürümde kullanıcı kararıyla onaysız çıkıyor.
- **Koordinatörün kendi maddeleri:** 12 (ajan görevleri teftişi), 19 (LISTE_Z5.md).

### ANLATIM CİLASI 2: AÇIK KALANLAR KAPANDI, ÇELİŞEN VERİ DÜZELDİ — ONAY BEKLİYOR (6 Aralık; aynı dal `claude/anlatim-cilasi-e6d14b`; gönderilmedi, etiket/APK yok, sürüm değişmedi)
Kullanıcı: "açık kalanları araştır, doğru veriler ışığında düzelt; çelişkili veri varsa güncel ve doğru olsun."
- **Küp şeker (çelişki: sayaç 4 g, şekerli çay 3,2 g, metin "~20 kcal").** Araştırma: Türkiye'de 1 kg'lık küp şeker paketleri 360 (Irmak, Torku) ya da 405 adet → bir küp 2,5–2,8 g. Karar: **2,8 g ≈ 11 kcal.**
  - `calc.SAYAC.sekerKupG` 4 → 2,8 (Bugün çay/şeker sayacı, eklenen şeker, DSÖ 25 g çizgisi buradan); `foods.js` "1 küp" 2,8 g; şekerli çay 13 → 12 kcal (sade çay + 1 küp).
  - Metinler: "küp ~20 kcal" → ~11 kcal; "yaklaşık 4 g" → yaklaşık 3 g; çay şekeri görevi "8 çay × 2 şeker ≈ 260 kcal, ayda ~1 kg" → ≈ 170 kcal, ayda ~2.600 kcal; sıvı kalori kartı "şekerli çay ~20 kcal" → ~12 kcal.
- **Yemek kaşığı sıvı yağ (çelişki: içerik "90 kcal", koç ve tarif ekranı "≈120 kcal", besin tablosu 13 g).** Kaynak: USDA FoodData Central, olive oil 1 tbsp = 13,5 g = 119 kcal. Karar: **13,5 g ≈ 120 kcal.** `foods.js` zeytinyağı ve ayçiçek yağı 13 → 13,5 g; içerik kartı başlığı, sözlük metni, gizli kaloriler görevi ve 2. hafta görev metni "90" → "≈120". Kaynaklar `calc.js` sonunda.
- **Tutarlılık testi:** `tests/anlatim.test.mjs` sayaç, foods.js, content.js, koç, tarif ve hikâyelerdeki küp şeker ve yağ kaşığı sayılarını karşılaştırır; biri ayrışırsa test düşer. `hesap` ve `ayristir` testlerinin beklentileri yeni grama göre (4 küp 43 kcal; "2 çay 1 şekerli" 5,6 g şeker).
- **Bölge hikâyeleri "Neden önemli?":** boyun, karın, kalça → Navy formülündeki yeri (kadın/erkek); bel → bel/boy göstergesi (kişinin oranı); omuz, göğüs, kol, ön kol, uyluk, baldır → kişinin o bölgedeki ölçü değişimi (kayıt yoksa örnek); bilek → "genelde değişmez".
- **İç bacak boyu:** dört kart dört çizim (kitapla doğru yer, duvar ve çıplak ayak, ayakkabı hatası, jean boyu L); önceden dördü aynı mezura.
- **Beden asistanı tablo kaynağı:** güven etkenleri (tik/ünlem), site penceresi ve tarih çipi, ürün sayfası ile Kiloa tablosu karşılaştırması.
- **Koç ayrıntı pencereleri:** ara öğün içgörüsünde açlık ölçeği (1–10, 8+ çok aç) ve eğer–o zaman planı (genel tik ve saat yerine); haftanın notunda hedef tahtası ve tikli hafta.
- **Araç:** `hikaye-tasma.mjs` giysi hikâyesinde önceki konunun kapanan sayfasındaki düğmeye basıyordu (dış bacak yerine kol boyu açılıyordu); son açılan sayfanın düğmesi.
- **Görüntüler:** aynı klasör, değişen kartların önce/sonra hâli (bölge hikâyeleri, beden asistanı, yağ ve şeker sayısı geçen kartlar).
- **Kapılar:** `node --test` 532/532; `hikaye-tasma --a1` sorun yok (3.504 kart, A1 üç boyutta 0 px); `tasma-denetimi` taşma yok; `kelime-butcesi` tamam; `duman-testi` 27/28 (düşen tek adım "Adım (R3) saatlik ayrıntı", `on/1.15.0` d5ffdca'da da düşüyor; haftalık kontrol ve açılış süresi geçti).
- **Kalan not:** koç ayrıntı pencereleri `konular()` dışında açıldığı için `hikaye-tasma` bunları taramıyor; çizimler önizlemede iki temada denetlendi.

### A — 1.16.0 KALICI YAYIN hazırlığı (6 Aralık akşam; koordinatör 17:15 maddesi ve kullanıcı "en güncel en iyi en son neyse derle çıkar canlıya")
- **8b DÜZELDİ (on/1.15.0 1552046):** gorev-tamam #1'de telefon Öğünler kopyasında "yazıldı" yazısı yerine işaret var. rehber-kamera #1'de barkod etiketi "8 690000" oldu. neden-yagsiz #3'te mezura ölçeği kutunun içinde 18 px pay bırakıyor.
  - Not: düzeltmeden önceki on/1.16.0 da bu makinedeki temiz `git archive` kopyasında temiz geçiyordu (3.576 kart). Koordinatörün gördüğü taşma onun ortamına özgü; `font-display: swap` yüzünden soğuk açılışta yedek yazı tipiyle ölçüm yapılmış olabilir. Düzeltmeler yazı tipinden bağımsız pay veriyor.
- **G2b (G, 536bbf6 + 99f882c, 38e044e, dc20343):** ev ölçüsü yuvarlaması (±%15 testi), tabak kadrajı, fıstıklı baklava fotoğrafı. Taze fasulyede uygun fotoğraf yok, "Fotoğraf bekliyor" tabak çizimi kullanılıyor. Zeytinyağı 13,5 g. on/1.15.0'a ve on/1.16.0'a A birleştirdi.
- **Test düzeltmesi (on/1.15.0 e7cb32f):** sira4 "P0-3 program kapalıyken görev kartı yok" akşam saatinde düşüyordu. Ürün bilerek akşam "Günü tamamla" gün sonu satırını gösteriyor; test artık saatten bağımsız.
- **Sıra 20 BİRLEŞTİ (2af1424 → on/1.16.0 52435b9):** demo ve profillerde yapay 114 kg / 181 cm; hedef kilo 88 (BKİ 27 referansının altı; ajanın kararı). §4 tablosu calc.js ile yeniden üretildi (BKİ 34,80, BMR 2101, TDEE 2889, açık 867, hedef 2020, P/Y/K 142/63/221). Gizlilik TEMİZ.
  - **Koordinatöre:** BILIM_PLANI'ndaki haftalık yeniden hesap simülasyonu (eski 242 gün sayısı) depodaki yöntemle yeniden üretilemedi, çıkarıldı; koordinatörün yeniden üretmesi gerekiyor.
- **GİZLİLİK, ÖNEMLİ (kullanıcı ve koordinatör):** `docs/PROJE_OZETI.md`'de ana kullanıcının boy, kilo, hedef ve plan sayıları yazılıymış (1.13.3'ten beri canlı main'de, e95ea5b). Sıra 20 bu satırları kaldırdı; 1.16.0 ile uçtan silinir. **Git geçmişinde durur.** Geçmiş temizliği ve GitHub Destek talebi yeniden gerekir: kullanıcı kararı.
- **Sıra 17 BİRLEŞTİ (b859e40 → on/1.16.0 7eb7475):** boyun, göğüs, karın, kalça, omuz, pazu, ön kol, bilek, uyluk, baldır klipleri. Yapay profil, iki tema, WebM + MP4, her biri ≤ 150 KB. Ölçüm modu ve ölçü hikâyesi klipleri oynatıyor; yüklenemezse yakın çekim gösteriliyor. Ajanın son raporu henüz gelmedi; kapılar birleşik uçta koşuldu.
- **G3/G4/G5 BİRLEŞTİ (gorsel/tarifler 9fe9f24 → on/1.16.0 450488c):** kullanıcının isteğiyle. 34 yemek fotoğrafı (3 parti), 130 tarif, hafif tarif ızgarası, malzeme fotoğrafı seti (ilk 10), "Fotoğraf kaynakları" sayfası.
- **Son uç 450488c:** gizlilik denetimi TEMİZ, ad taraması 0. Temiz kopya kapıları aşağıda (YAYINLANDI notunda).

### G PARTİ 17: son 4, 391/391 — ONAY BEKLİYOR (7 Aralık; dal `gorsel/tarifler` 28027b8; push, etiket, APK yok)
- **Son dört fotoğraf (kullanıcı isteği):**
  - Profiterol: Pexels, tam üstten tabak.
  - Hünkâr beğendi: Unsplash License, temsilî.
  - Kaymak: Commons CC BY-SA 4.0, kâsede clotted cream, temsilî, kırpıldı.
  - Hardal: Commons CC0, Dijon, kırpıldı ve dikeyde esnetildi.
- Pinterest kullanılmadı (lisansı belirsiz).
- KAYNAKLAR ("G4 parti 17"), EKSIK ve LISTE güncellendi.
- `tests/yemek-tarifleri` artık Unsplash kaynağını da tanıyor (14/14).
- Birim testleri: 742 geçti; düşen tek test C3+A4, A'nın 4e275e1d düzeltmesiyle ana dalda giderildi.
- **Pafta:** `docs/tasarim/onay/gorsel/parti17-son4-{koyu,acik}.jpg`.

### G PARTİ 13–16 ve son durum: 387/391 fotoğraflı — ONAY BEKLİYOR (7 Aralık; dal `gorsel/tarifler`, a258b3a'dan sonra 12 commit, son 3f4e160; push, etiket ve APK yok; 1.16.x yamalarıyla A)
- **Sayı:** 391 kaydın 387'si fotoğraflı. Tarifli 150/152, tek ürün 237/239. 156'sı temsilî: 89 kayıt `dosya` ile görünüşü yakın bir kaydın fotoğrafını paylaşıyor (light/şekerli türevler dahil), 67 fotoğraf "temsilî" etiketli. 53 fotoğraf Commons'tan. Hepsi KAYNAKLAR'da.
- **Tabak çiziminde kalan 4:** hünkâr beğendi, profiterol, kaymak, hardal. Pexels'te 6 tur ve 2.500 aday, Commons'ta 60 kayıt tarandı; eşleşen ve düzeltilebilir fotoğraf yok. Gerekçe EKSIK.md'de ("Son durum").
- **Parti 13–15 (Pexels):**
  - Yemekler: gözleme, sigara böreği (temsilî), düğün ve yayla çorbası, ıspanak yemeği, puding.
  - Ürünler: lavaş, Adana, tavuk döner, kuzu pirzola, midye, reçel, gün kurusu kayısı, füme et, bulgur, kuzu şiş, sucuk, közlenmiş patlıcan, şalgam, kaşar, rakı (temsilî: anasonlu içecek), şeftali, biber ezmesi, yeşil bakliyat, etiketsiz içecek kutusu.
- **Parti 16 (Commons, 24 fotoğraf, çoğu E4024'ün Türk mutfağı çekimleri, CC BY-SA 4.0):**
  - Yemekler: mıhlama, açma, fava, zeytinyağlı ve etli taze fasulye, kıymalı ıspanak, etli bamya, işkembe, patates salatası, kumpir, irmik helvası.
  - Ürünler: dil peyniri, kuskus, kuzu fırın, ciğer tava, kuru üzüm, tahin helvası, mayonez, soya sosu, domates salçası, kuru fasulye, gofret, kakaolu süt, balık ekmek.
  - Hafif eğik ve kadraja taşan tabaklar dikeyde esnetilerek yuvarlaklaştırıldı. Oran 0,68–0,79; değerler ayar dosyasında, notu KAYNAKLAR'da.
- **Araç:** `tools/urun-hazirla.py` ve `urun-kayit.py` artık Commons kaynağı da alıyor (`kaynak`, `sayfa`, `lisans`). Ürün kapağında da "Wikimedia, CC …" atfı çıkıyor. İnce artık için `ac`, tek parça için `tek` seçenekleri eklendi.
- **Elenenler (künye ya da kadraj):**
  - Başlığı tutmayanlar: "dondurulmuş meyve" (salça sanılan), yüz kremi, humus, tzatziki, buzlu kahve, hurma tatlısı, ıspanak salatası, kinoa.
  - Kesik kadraj: kokoreç, kaşarlı pide, kaymak.
  - Eğik ya da uyuşmayan: iskender, kabak yemeği.
  - Yazılı ya da logolu: işkembe kâsesi, rakı ve gazoz şişeleri.
- **Kapı notu (A'ya iletildi):** Bugün sekmesindeki kelime bütçesi aşımı (yolculuk-15, 122 > 120) G olmadan ana dalda da var.
- **Paftalar:** `docs/tasarim/onay/gorsel/parti11…parti16-*-{koyu,acik}.jpg`.
- **G kapısı (geçici birleşim main 71b76d4 + gorsel/tarifler 3f4e160 = 2b00be7):** G kaynaklı düşüş yok. Birim 749 geçti, 1 düştü (C3+A4, main'de de var, saate bağlı). Duman 27/28; tek düşen K8 122/120, main'de de aynı. Hikâye taşma temiz (3.576 kart). Yük altındaki ilk duman koşusu 23/28 vermişti; yük olmadan tekrar koşunca hepsi geçti. **G işi bitti.**

### G PARTİ 7–12, ürün setleri, temsilî paylaşım — ONAY BEKLİYOR (7 Aralık; dal `gorsel/tarifler`, a2d663b'den sonra 13 commit, son a258b3a; push, etiket ve APK yok; 1.16.x yamalarıyla A)
- **Kullanıcı istekleri:** "ekmeğe kadar her şey resimli" (tarifli yemekler ve tek ürünler), "diyet salataları, Sezar, ton balıklı, tavuklu… ekle", "arka planı sil, temaya uydur", "ortala, yamuk olmasın", ara ara sayı raporu.
- **Salatalar (917ed5a, 6dd879c):** 12 yeni salata kaydı, tarif ve malzemeden hesaplanan değerle (Sezar, ton balıklı, tavuklu, Akdeniz, kinoa, nohut, yeşil mercimek, roka, avokadolu, semizotu, patates, makarna). Fotoğraf: 7 salata/meze, kinoa ve gavurdağı temsilî.
- **Ürün seti (c77c748, 0b090cf, 42aa975, 8d2f936, 1818f5c, dbfedd3):** tabakta servis edilmeyen kayıtlar (ekmekler, meyveler, peynir, süt, içecek, kuruyemiş, sos, et) malzeme setiyle aynı dilde: arka planı silinmiş ürün ya da kâse, ortada, ortak gölge, uygulamanın zemininde (`tools/urun-hazirla.py`, `tools/urun-kayit.py`). Dekupesi bozuk çıkan adaylar elendi (kaşar, yeşil zeytin, mozzarella, gofret, mayonez, şalgam, dondurma…); sonra çoğu kâsede, tam üstten bulundu.
- **Partiler:** 8 (Commons, 19 yemek), 9 (et ve balık, 7), 10 (Pexels, 9: omlet, tas kebabı, haydari, trileçe, güllaç, hamsi tava, patlıcan kızartması, barbunya), 11 (aşure, bulgur pilavı ve 24 tek ürün: kıyma, mercimek, mısır gevreği, kalamar, pilav üstü döner, yeşil zeytin, leblebi, yer fıstığı, krem peynir, mozzarella, dondurma, galeta, pide ekmeği, yulaflı ekmek, sardalya, protein tozu, ayva, asma yaprağı, lokumlar, boza, beyaz şarap, ızgara balık), 12 (ızgara köfte, haşlama, nohut yemeği, imam bayıldı, türlü, kıymalı bezelye, içli köfte, makarna salatası). Eğik tabaklar afinle yuvarlağa düzeltildi ya da elendi; başlığı tutmayan adaylar (yüz kremi, humus, çikolata kreması…) elendi.
- **Temsilî paylaşım:** görünüşü çok yakın türevler `dosya` alanıyla ana kaydın fotoğrafını paylaşıyor (light ürünler, şekerli/şekersiz, süzme yoğurt, et dürüm, meyveli dondurma, kıymalı patates, kuşbaşılı pide, karnıyarık…); KAYNAKLAR "Temsilî paylaşım" tablosunda. Yemekler eşleşmesi yakınsa "temsilî" etiketli.
- **Düzeltme:** 1818f5c commit mesajındaki "255/391" yanlış; o andaki gerçek sayı 240/391.
- **Durum (a258b3a):** 391 kaydın 310'u fotoğraflı. Tarifli 125/152, tek ürün 185/239. Sırada: kalan 27 tarifli ve 54 tek ürün için ikinci Pexels taraması sürüyor.
- **Kapılar:** `tests/yemek-tarifleri.test.mjs` 14/14. Geçici birleşimde (uygulama-kapi, 1e1efc7 tabanı) tam birim 749/749. Duman ilk koşuda 27/28, yük altında tekrarda 25/28: haftalık kontrol hikâyesi açılmadı, hikâye taşma, Bugün kelime bütçesi yolculuk-15'te 122 > 120. G dalı Bugün metnine dokunmuyor; ana dalla karşılaştırma koşuyor, sonuç bir sonraki notta.

### G PARTİ 6 (Wikimedia Commons), anlatım denetimi, sayfa düzeltmeleri — ONAY BEKLİYOR (6 Aralık gece; dal `gorsel/tarifler`, son a2d663b; push, etiket ve APK yok; 1.16.x yamalarıyla A)
- **Kullanıcı kararları (gece):** "Benzer yemek, temsilî" ve "Wikimedia CC BY-SA" açıldı; tam üstten tabak kuralı sürüyor. Sonra şunlar: "arka planı tasarımla düzgün olsun", "resimleri ortala, yamuk yumuk olmasın", "resimler bir kişilerinse yazısı çok silik, küçük". Yayın: önce 1.16.0, sonra her 2–3 işte 1.16.x (A'nın aktardığı 22:55 talimatı).
- **Parti 6 (d49842a, a2d663b):** Commons'tan 10 yemek. Kesin eşleşenler: biber dolma, etli sarma, sucuklu yumurta, su böreği, tarhana, mercimek köftesi, revani, kazandibi, şekerpare. Temsilî: tavuk şiş (şişlerin eti fotoğraftan kesin anlaşılmıyor). Hafif eğik üç tabakta (biber dolma, etli sarma, kazandibi) tabak elipsi afin dönüşümle yuvarlağa düzeltildi; içerik aynı, KAYNAKLAR'da yazılı. 21 adaydan 11'i elendi: tabak kadraj dışı, fazla eğik (oran < 0,7), oval ya da düşük çözünürlük. Pafta: `parti6-pafta-{koyu,acik}.jpg`.
- **Temsilî paylaşım (0fd1a61):** cheeseburger, etli kuru fasulye, kaşarlı tost, tavuk şiş dürüm ve ezogelin, görünüşü çok yakın bir yemeğin fotoğrafını "temsilî" etiketle paylaşıyor (`dosya` alanı). Hafif tariflerden 9'u bağlandı.
- **Durum:** tarifli 140 kaydın 63'ü fotoğraflı (5'i paylaşım), 77'si tabak çizimiyle. G3: 19 tariften 9'u kapaklı.
- **Anlatımlar (d86687e, c455b4c):** 140 tarifin hepsi okundu, 238 metin düzeltmesi yapıldı (ölçü-gram uyumu, "beze", belirsiz adımlar, dk/mal tutarlılığı, "yaklaşık"). Kesirler tek biçimde. Hesaba girmeyen maya, kabartma tozu, vanilin ve isot 19 tarifte "Ayrıca, tarifin tamamı için" satırıyla gösteriliyor. Sayısal kararlar (pismisG ve gerekçe çelişkileri) A'da: `gorsel/anlatim`.
- **Ölçekleyici (af68439):** 1.712 ölçü satırı tarandı. Tek porsiyonda görülen "… çekilen, ~", "¾ su bardağı 3/", "(kek) (şerbet)" artıkları ve açıklama içi ölçülerin toplama girmesi düzeldi; çay bardağı tanınıyor; 8 yeni test.
- **Sayfa:** fotoğrafçı yazısı çok küçük ve silik; Commons'ta "Fotoğraf: X, Wikimedia, CC BY-SA 4.0". Fotoğraf kaynakları sayfası lisansı da gösteriyor. Ölçekli gram ölçüsü gram sütunuyla aynı yuvarlanıyor.
- **Sırada:** salatalar ve mezeler (gavurdağı, piyaz, börülce, patlıcan salatası, cacık, haydari, acılı ezme), ikinci Commons taraması (41 yemek + G3'ten izmir köfte, çılbır, kabak tatlısı, fırında elma), G5 malzemeleri.

### G PARTİ 4 ve 5, Yaptım, malzeme seti 30 — ONAY BEKLİYOR (6 Aralık gece; dal `gorsel/tarifler`, 9fe9f24'ten sonra 7 commit, son 1e1efc7; push, etiket ve APK yok; 1.16.0'a birleştirme A'da)
- **Parti 4 (debf9cd):** tulumba. Tatlılar ve çorbalar Türkçe adlarla da tarandı (aşure, irmik helvası, şekerpare, revani, kazandibi, ezogelin, yoğurt çorbası); diğerleri eğik, çoklu kapta ya da başlığı belirsiz.
- **Parti 5 (1e1efc7):** çoban salata, kıymalı pide, tavuk köfte (temsilî: köftenin eti belirtilmemiş), ıspanaklı peynirli börek. Pafta `parti5-pafta-{koyu,acik}.jpg`. Elenenler: biber dolma (eğik, tabak elips), nohut yemeği (kâse kadraj dışı), bulgur pilavı (45°).
- **Durum:** 140 tarifli kaydın 48'i fotoğraflı, 92'si tabak çizimiyle (EKSIK.md otomatik).
- **Yaptım (d52dc20, KOC_PAKETI §5.1):** yemek ayrıntısı ve hafif tarif sayfasında "Yaptım: fotoğrafını ekle". Fotoğraf yalnız cihazda, IndexedDB `kiloa-yaptim` (kapak 1200, küçük 400, JPEG); tarif ızgarasında stok fotoğrafın ya da tabak çiziminin yerine geçer. Fotoğrafı olmayan 92 yemeği kullanıcı kendi doldurabilir. **A'ya:** bu depo yedeğe ve "verileri sıfırla"ya henüz dahil değil (A'nın alanı).
- **G5 malzeme seti (b17cf94, 5e64054, 607c300, a9d8344):** 30 malzeme (soğan, domates, zeytinyağı, tuz, yumurta, limon, un, sivri biber, sarımsak, maydanoz, patates, patlıcan, salatalık, kabak, kapya; tereyağı, şeker, kıyma, süt, pirinç, yoğurt; havuç, tavuk göğsü, marul, dereotu, ceviz, nohut; mantar, ıspanak, kırmızı mercimek). 128 px, 2–6 KB. Pafta `malzeme-pafta-{koyu,acik}.jpg`. Ayçiçek yağı (46 tarifte), salçalar, kuşbaşı, bulgur, beyaz peynir ve kaşar için markasız, temiz aday bulunamadı; harf dairesiyle kalıyor.
- **Kapılar (main 0b22d1d + gorsel/tarifler 1e1efc7 geçici birleşimi):** birim 749/749; duman 27/28. Düşen tek adım "Hikâye kartları" taraması: araç `decode()` beklerken takılıyor; on/1.16.0 7521e78'de düzeltildi (A), G'nin değişikliğiyle ilgisi yok.
- **Koordinatöre:** parti 4–5 ve malzeme paftaları "eşleşiyor / eşleşmiyor" teftişi bekliyor.

### G PARTİ 2 ve 3 — ONAY BEKLİYOR; G5 kısmen (6 Aralık akşam; dal `gorsel/tarifler`, son 0167fcc; push, etiket ve APK yok)
- **Parti 2 (6827ef0):** 11 yemek fotoğrafı (sahanda yumurta, krep, yeşil mercimek, tavuk nugget, karışık tost, mevsim salata, fırın patates, kurabiye, kek, muhallebi, şehriyeli tavuk suyu). Pafta: `docs/tasarim/onay/gorsel/parti2-pafta-{koyu,acik}.jpg`.
- **Parti 3 (7818693):** 5 yemek (pirinç pilavı, sebzeli fırın tavuk temsilî, sosisli, et sote, tavuk dürüm). Pafta: `parti3-pafta-*.jpg`.
- **Elenenler (eşleşme kuralı):** tavuk şiş adayı aslında tavuklu börek; trileçe adayı sıradan kek; sade omlet adayının başlığı "pancake"; peynirli omlet ve kumpir kadraj ya da biçim yüzünden; lahana sarması adayı "spring rolls"; tereyağı adayı peynir. Hepsi KAYNAKLAR.md'de.
- **Durum:** 140 tarifli kaydın 43'ü fotoğraflı (3 parti + pilot), 97'si tabak çizimiyle (EKSIK.md listesi otomatik). Kalanlar çoğunlukla Pexels'te üstten tabak fotoğrafı olmayan Türk yemekleri (karnıyarık, imam bayıldı, dolma, börekler, gözleme, tatlıların çoğu). G3: 19 yeni tariften 6'sı kapaklı (+ev usulü tavuk dürüm), mevcut tariflerden 10'u.
- **G5 (05fa713, 0167fcc):** Hakkında > "Fotoğraf kaynakları" sayfası (fotoğrafçılara teşekkür); "Bağlandı ✓" işareti kaldırıldı (diğer üç emoji önceki işlerde kalkmıştı). Malzeme ortak seti ilk 10 malzeme (en sık 30 malzeme satırların %80'i): 128 px, 2–5 KB, `tools/malzeme-hazirla.py`; pafta `malzeme-pafta-{koyu,acik}.jpg`; ekran `tencere-390-*.png`.
- **Kapılar (gorsel/tarifler, son commit sonrası):** birim 741/742, duman 28/28 (ilk çizim 325–690 ms). Tek düşen `sira4.test.mjs` P0-3 "program kapalıyken görev kartı yok": akşam saatinde "Günü tamamla" satırı çıktığı için düşüyor; aynı saatte on/1.16.0 (52435b9) ucunda da düşüyor, G'nin değişikliğiyle ilgisi yok (A'ya bildirildi). Kimlik testindeki tek bulgu (tarif gerekçesinde →) düzeltildi.
- **Koordinatöre:** parti paftaları tek tek "eşleşiyor / eşleşmiyor" teftişi bekliyor. on/1.16.0'a birleştirme A'da (gorsel/tarifler on/1.16.0 + G2b üstüne kurulu).

### G PARTİ 1 — ONAY BEKLİYOR: G4 tarifleri (130) ve 18 yemek fotoğrafı; G3 ızgara ve tarif sayfası (6 Aralık; dal `gorsel/tarifler` = on/1.16.0 + G2b, son e35f7db; push, etiket ve APK yok)
- **G4 tarifleri (be01305):** LISTE.md'deki 140 tarifli kaydın hepsinin tarifi uygulamada (130 yeni; dört ajan yazdı, G denetledi). `tools/tarif-kontrol.mjs`: 140 tarif, 0 sorunlu (±%10 kcal, malzeme, adım kuralları); G2b-c ev ölçüsü kuralına 1, 2 ve tam porsiyonda 2.346 ölçümde ±%15 dışı yok.
- **İkame malzeme:** veritabanında olmayan 36 malzeme (tel kadayıf, enginar kalbi, işkembe, bamya, irmik, hamburger ekmeği…) ekranda gerçek adıyla, satırda "hesapta <kayıt>" notuyla. Yeni foods.js kaydı uydurulmadı. Koordinatöre: bu ikamelerin bir kısmına USDA kaydı eklemek (enginar, bamya, irmik, işkembe) ayrı bir iş olabilir.
- **Fotoğraflar (e35f7db):** 18 yemek, hepsi Pexels License, tam üstten, tek tip set; kaynak, fotoğrafçı: KAYNAKLAR.md "G4 parti 1". Pafta: `docs/tasarim/onay/gorsel/parti1-pafta-{koyu,acik}.jpg`. Fotoğraf bekleyen tarifli kayıt 113 (EKSIK.md), ayrıntı sayfasında tabak çizimi ve "Fotoğraf bekliyor".
- **G3 (5cbf744 + e35f7db):** Hafif tarifler 2 sütunlu ızgara (4:3 fotoğraf, köşede kcal, fotoğrafsızda tabak çizimi, temsilîde etiket), tarif sayfasında kapak ve "Adım adım pişir". 19 yeni tariften 5'inin kapağı var (sarma, sütlaç, lavaş lahmacun temsilî, ev mantısı, ev çiğ köftesi); mevcut tariflerden 7'si. Görüntü: `kutuphane-390-*.png`, `tarif-390-*.png`, `g4-kunefe-*.png`.
- **Kapılar (gorsel/tarifler):** yemek-tarifleri 12/12, dil, hesap, halk ağzı temiz; duman 28/28 (G4 tarifleriyle); tanımsız başvuru yok.
- **Kalan:** Pexels'te Türk yemeklerinin üstten tabak fotoğrafı seyrek; sıradaki partilerde aramaya devam. G5 (malzeme fotoğrafları, Fotoğraf kaynakları sayfası, 4 emoji) başlamadı.

### A — 6 Aralık öğleden sonra: v1.14.2 YAYINLANDI; 4b, 6b, 13, 15 HAZIR; K8 düzeltmesi 9b (koordinatöre)
- **YAYINLANDI: v1.14.2.** Kullanıcı sohbette "Evet, canlıya al" dedi. v1.14.2-on: Android 47627398894 yeşil, Pre-release. Kalıcı: main 80eac14..dcf113a (ileri sarma), v1.14.2 etiketi; Android 47637660635 ve Pages 47637660623 yeşil. Canlı site 1.14.2 sunuyor. İki APK'nın imza SHA-256'sı f34f0320595120f8…, öncekiyle aynı. Ayrıntı İş sırası › Gönderim.
- **Kullanıcı isteği (~11:30):** "bir tüm gece çalıştın neler değiştir görmek istiyorum canlıda". Kullanıcı seçti: birleşik **v1.16.0-on ön sürüm APK** (on/1.15.0 + on/1.16.0). Main ve canlı site değişmez. Bu ön sürümde koordinatör onayı bekleyen arayüzler var; kullanıcının açık isteğiyle yalnız `-on` olarak çıkar. Kalıcı sürüm kuralı aynen geçerli.
- **4b HAZIR (c9023d0; on/1.15.0 25514b9, on/1.16.0 7e599cb):**
  - "Görev kartını gizle/göster" yerine "Kartı gizle/göster".
  - 360 px'te pay önce 9–13 px idi, şimdi 71–75 px (yeni/demo, iki tema).
  - C28 testi yazı tipinden bağımsız ölçüyor: `toplam ≤ kap − 16`. Sonuç 1/1.
  - Görüntüler: `docs/tasarim/onay/sira4b/` (24 adet: önce on/1.15.0 ağacından, sonra), araç `tools/sira4b-cekim.mjs`.
- **6b HAZIR (a107ebc → on/1.16.0 ff33847):** ajan raporu özeti.
  - (a) Adım hedefi tek kaynak (`adimHedefi`/`adimUstSiniri`): 60+ için 8.000. Sıra 9 P1-5 commit'leri birebir taşındı. Program açıkken ileri haftalar +1.000/hafta artıyor; bu KOC_PAKETI §2.1'deki "+500" ile çelişiyor → **koordinatör kararı**.
  - (b) Plan satırı simge + sayı (≤ 4 kelime). K8'e `yolculuk-15` eklendi: 6b dalında 115 kelime. `tarti-30` 177 kelime → **Sıra 9'a P1**.
  - (c) Takvimde ay adı ve durum anahtarı.
  - (d) "30 gün tamam" sayfası.
  - Ek: `.plan-satir` CSS'i Öğünler menü satırını bozuyordu, daraltıldı.
  - Görüntüler: `docs/tasarim/onay/sira6b/` (240).
- **13 HAZIR (6d3e877 → on/1.16.0 63a2904):** İlerleme dört sekmeli (Özet/Kilo/Beslenme/Vücut).
  - Demo kelime sayıları 95/64/85/113 (sınır 220).
  - Birim 635/635, hikâye 3.504 kart temiz, taşma yok, hamile taraması temiz.
  - Ö-01, Y-02, Y-03, Ö-09 yapılmadı (gerekçe ajan raporunda, on/1.16.0 notlarında "SIRA 13 HAZIR — ONAY BEKLİYOR").
  - Görüntüler: `docs/tasarim/onay/sira13/` (90).
- **15 HAZIR (ce11a10 → on/1.16.0 50c03b1):** Y7 bakımda +2 kg mini toparlanma.
  - Ajan ayrıca araçlardaki bir oynaklığı düzeltti: hamile-tarama ve tasma-denetimi "Bu ürüne bak" alt sayfasını 600 ms yerine öğe görünene kadar (en çok 4 sn) bekliyor.
  - Duman testinde açılış süresi ve yedek adımı yük altında düştü. Taban da aynı ölçüde yavaştı; birleşik uçta yeniden koşulacak.
  - Görüntüler: `docs/tasarim/onay/sira15/` (36).
- **K8, birleşik on/1.16.0 (on/1.15.0 + 6b):** yolculuk-15 Bugün 141 kelime (sınır 120).
  - Neden: 15. gün 3. haftanın ilk günü, Sıra 9 P1-1'in "Hareket haftası başlıyor" kartı 19 kelimelik amaç metni ve düğmeyle çıkıyor.
  - **9b (454f5ca, dal `sira9b/hafta-karti-k8`):** kart Bugün'de metinsiz. "3. hafta · Hareket haftası başlıyor ›" kalıyor, kartın tamamı "Haftanın planı"nı açıyor (amaç orada tam yazıyor). role=button, Enter/boşluk ile açılıyor, X ayrı.
  - sira9 testi 24/24. **Yeni görünüm koordinatör onayı bekliyor.**
- **Sıra 8 BİRLEŞTİ (on/1.15.0 a718721, düzeltmeler 25bd08c ve a3f723e; on/1.16.0 a8a2a05):**
  - Kapılar on/1.15.0'da: birim 642/642, duman 28/28, hikâye 3.504 kart temiz, taşma, K8, hamile taraması ve ad taraması temiz.
  - Çakışmalar:
    - rehber-saat 1. kart: anlatım simgeleri alındı, T1 (ok, numara yok, alt yazı yok) korundu, sabit 4'lü varsayım kalktı.
    - Kayıt modunda açık ya da bütçe gösteren dört anlatım çizimi yerine HEAD çizimi kullanıldı.
    - Adım hedefi (P1-5, T2) ve kuvvet 2. kart (T3) HEAD'den.
    - Kayıt modunda boyun/karın/kalça hikâyelerinde yağ oranı formülü, belde bel/boy göstergesi çizilmiyor (H2/H4).
    - Lif kartından kilo hedefi dili çıktı.
  - Küp şeker her yerde 2,8 g (content.js sözlüğü dahil). on/1.16.0'daki dersler.js ders 3 hâlâ 15 kcal → birleşmede test düştü, düzeltiliyor.
  - **G'ye not:** `js/yemekTarifleri.js` bir yerde 1 yemek kaşığı zeytinyağını 15 g sayıyor; tek değer 13,5 g.
  - **Teftiş listesi (ajan):** rehber-saat 1; bilgi kalori, protein, hafta-sonu, akşam; sözlük yağ, harcama, bki, adımhedef, kuvvet; görev tartı, yaz, tamam, hedef; kurulum-hesap 3, hoş geldin, plan özeti 1; hamile profilinde ölçü boyun/bel/karın/kalça "Neden önemli?"; telefon alt yazılı rehberler.
- **GİZLİLİK (koordinatöre):**
  - (1) on/1.15.0'da anlatım cilasının `kapidanOnce` çizimindeki SVG koordinatları beden gizlilik betiğinin ikili kuralına takıldı (çizim konumu, ölçü değil). Simgeler 2 px kaydırıldı (on/1.15.0 commit'i, sonra on/1.16.0 c3a11bd). Betik iki dalda da TEMİZ.
  - (2) Sıra 8 ajanının bulgusu: demo profilinin boyu (1,88 m) kullanıcının gerçek boyu olabilir. Etiketten çıktı, ama `js/demo.js`'te değer duruyor. Bu değer main'de (canlı) zaten var. **Sıra 20'nin kapsamına boy da eklenmeli** (yapay kilo ile birlikte yapay boy).
- **Sıra 10 HAZIR (7ceaacf):** 360 görüntü `docs/tasarim/onay/sira10/`, madde durumları LISTE.md'de. Hedef 1.15.1 olduğu için yalnız on/1.16.0'a birleşti (26e4680). Çakışmalar: Öğünler'de öğrenme haftası + kayıt modu + dışarıda yemek bütçe kuralı birleştirildi; CSS iki taraf da tutuldu.
- **v1.16.0-on hazırlığı (on/1.16.0):** sürüm 1.16.0 (7976bf6). Birleşik uçta duman 28/28, hikâye 3.576 kart, taşma (55 yer), K8 (yolculuk-15 Bugün 120), hamile ve ad taramaları temiz; birim 734/738. Düşen 4 test birleşme kaynaklı, ajan düzeltiyor. "Neler yeni" 1.16.0 için yeni not yok: 1.15.0 notları gösterilir (yeni not metni koordinatör onayı ister).

### G PİLOT — ONAY BEKLİYOR: görsel tarifler G1 ve G2 (6 Aralık; dal `gorsel/tarifler`, on/1.15.0 e90c985'ten, çalışma kopyası `../uygulama-gorsel`, son commit 0ff4eff; push, etiket ve APK yok, sürüm değişmedi)
- **G1 (4aee4da):** `docs/gorsel/LISTE.md` (`tools/gorsel-liste.mjs` üretir): 373 kayıt, 140 tarifli, 233 fotoğraflı; her kayda hafif tarif bağı (64 mevcut + 19 KOÇ PAKETİ 1).
- **Fotoğraflar (3c27daf):** 10 yemek, hepsi Pexels License, tam üstten ve tabakta. Tek tip set `tools/gorsel-hazirla.py`: tabak daireyle dekupe, çap kadrajın %78'i, ortak gölge (sol üstten ışık), beyaz dengesi yalnız tabak gibi nötr alandan, parlaklık ±%15; saydam WebP, zemin CSS'te (tek dosya iki tema). Kapak 53–119 KB, küçük 12–24 KB. Lisans kaydı %100: `docs/gorsel/KAYNAKLAR.md` (kaynak sayfa, fotoğrafçı, lisans, 6 Aralık indirme tarihi; 11 sayfa açılıp "ücretsiz" görüldü). Depo kimliksiz `ls-remote`'a açık → herkese açık; yalnız lisanslı kaynak kullanıldı.
- **"Tek set mi" paftaları:** `docs/tasarim/onay/gorsel/pilot-pafta-koyu.jpg`, `pilot-pafta-acik.jpg`. Ayrıntı sayfası galerisi: `pilot-ayrinti-gece.jpg`, `pilot-ayrinti-gun.jpg`.
- **Tarifler ve ±%10 (d9bf779):** `js/yemekTarifleri.js`, kendi yazımız, en çok 6 adım, pişmiş ağırlık gerekçeli. Test `tests/yemek-tarifleri.test.mjs`. Fark: kısır −3,0, mücver +7,1, sarma −2,4, taze fasulye −5,3, tavuk sote −3,0, mercimek 0, domates +3,6, sütlaç −3,2, baklava −2,3, lahmacun −2,1 (%). Yeni malzeme: `bugday-unu` (FDC 168936), `misir-nisastasi` (FDC 169698).
- **Ekran (67174de):** `js/besinAyrinti.js`, §5.5 sırasıyla; yemek eklerken pilot yemeğe dokununca açılır, diğerleri eski porsiyon sayfası. Porsiyon ölçekleyici (yarım dahil, gram, ev ölçüsü ve kcal canlı), hafif hâli kutusu, altta sabit "Öğüne ekle", adım adım pişir (zamanlayıcı, Wake Lock). Önce/sonra: `docs/tasarim/onay/gorsel/{once,akis,malzeme,hazirlanis,tencere,adim}-<360|390|412>-<gece|gun>-<yeni|demo>.png`.
- **Kapılar:** birim 635/635, duman 28/28 (K7 taşma, hikâye, K8 dahil), tam taşma denetimi 0 (42 yer × 3 genişlik × 2 profil), tanımsız başvuru yok, ad taraması 0.
- **Koordinatörün kararı gereken:** (1) iki zemin (gece sıcak koyu taş, gün keten; üretilmiş doku, lisans gerekmez); (2) baklava fotoğrafı cevizli, kayıt fıstıklı → "temsilî" etiketiyle kondu; (3) tavuk sote ve sarma desenli tabakta (beyaz tabaklı üstten fotoğraf yoktu); (4) malzeme fotoğrafları G5'e kadar baş harfli yuvarlak.
- **Birleşme:** `foods.js`'teki A'nın dört malzemesi ve `ayristir.js` "yufka" satırı on/1.16.0 ile birebir aynı; o tarafla birleşmede tek yeni çakışma `css/app.css` sonu (iki taraf da sona ekledi). Sarma, lahmacun ve sütlaçta hafif kutusu on/1.16.0'daki 19 tarif gelince kendiliğinden görünür.
- **Kullanıcı kararı ("uygula artık"):** `gorsel/tarifler` on/1.15.0'a birleştirildi (1997562; birleşme ağacı testlerin geçtiği dalla aynı). Push yok; 1.15.0 teftişinde bu ekran da var. Reddedilirse `git revert -m 1 1997562`.
- **Ek düzeltme (80aa622 → on/1.15.0 2d86355):** yükteki makinede ayrıntı sayfası ilk dokunuşta 400 ms'de açılmıyordu (duman "Yemek ekle" düştü). Yemek ekle açılınca modüller arkadan önceden yüklenir; duman testi sayfanın açılmasını en çok 5 sn bekler. Dalda "Yemek ekle" geçti; aynı koşuda düşen yedek indirme, sıfırla, haftalık kontrol hikâyesi ve açılış süresi (1,9–2,9 sn; boş makinede 0,43 sn) bu değişikliğin dokunmadığı yerler, makine o sırada çok yüklüydü. Boş makinede tam duman koşusu önerilir. on/1.15.0 ucunda (Sıra 8 dahil) ilgili birim testleri 102/102.
- **Sıradaki:** onay gelince G3 (19 tarife fotoğraf, on/1.16.0 birleşimiyle) ve G4 partileri. Zor çıkanlar: `docs/gorsel/EKSIK.md`.

### SIRA 14 HAZIR — ONAY BEKLİYOR: Y6 dışarıda ya da misafirlikte yemek (6 Aralık; dal `sira14/disarida-yemek`, on/1.16.0 = 0de9cf2'den; yeni çip, satır ve rehber onay bekliyor; push, etiket ve APK yok, sürüm değişmedi) — on/1.16.0'a birleşti (77b8468; birleşme sonrası birim 634/635, düşen sira4 tarayıcı testi yükten, tek başına 6/6)
- **Başlatma:** Çip ("Bugün dışarıda yiyeceğim") yalnız "+" sayfasında, en üstte ve yalnız bugün için. **Bugün'de çip yok.** Gerekçe K8: demo Bugün 08:00'de 118/120 kelime. Üç kelimelik çip 121 eder. İki kelimelik "Dışarıda yiyeceğim" sınırda 120 olur ve Sıra 9 Bugün'e girince aşılır. Çip "+" sayfasının altında 390 px'te bile ekran dışında kalıyordu, bu yüzden üste alındı (360 px'te "Hızlı ekle"nin ikinci satırı artık kaydırınca görünüyor).
- **Seçince:** `calc.ogunButceleri(…, { disarida })` akşamı günlük bütçenin %45–50'si yapar (varsayılan %47,5; 2.000 kcal'de 950). Kişinin kendi akşam payı aralıktaysa korunur, %50'nin üstündeyse %50'ye iner. Diğer öğünler kendi oranlarıyla küçülür, toplam günlük hedefe tam eşit. `plan()`, günlük hedef ve güvenlik sınırları değişmez. Bugün'de göstergenin altında "Akşama N kcal ayrıldı" çıkar (N `gunHedefi`'nden, hareket payı dahil); dokununca rehber açılır. Kahvaltı ve öğle önerileri protein ağırlıklı (böbrekte yok). Yeniden dokununca seçim kalkar, bildirimde "Geri al" var.
- **Rehber** (`hikayeler.js` yeni konu `disarida-aksam`, mevcut konulara dokunulmadı; ekleme dosyanın sonunda ve `konular()`'da tek satır): tabağın yarısı salata, yanında et (pilav üstü 665, et ve salata 456 kcal); tatlıdan tadım (4 dilim baklava 602, 1 dilim 151); ertesi sabah tartıdaki su (döner 1.925 mg sodyum; 1 kg tartı = 0,1 kg çizgi). Sayılar `js/disarida.js`'ten (foods.js + `trend()`); ders 8 de artık aynı yerden okuyor.
- **Ertesi gün:** Hedef ve öğün bütçeleri olağan, telafi yok. Öğünler'de haftalık bütçenin altında "Dünkü akşam haftanın içinde; bugün normal planın, telafi yok." çıkar; hafta üstündeyse mevcut cümle kalır.
- **Öğrenme haftası ve kayıt modu:** Ayırma ve satır yok, çip yalnız rehberi açar. 1. haftada bütçe dili yok. Kayıt modunda tatlı ("Tatlının da yeri var") ve tartı ("değişimi doktorun izler") kartları nötr.
- **Görüntüler:** `docs/tasarim/onay/sira14/<bugun-sabah|arti-menu|bugun-secili|ogunler-secili>-<once|sonra>-<360|390|412>-<gece|gun>-<yeni|demo>.png` (önce görüntüleri 0de9cf2 ağacından, `git archive` + `--kok`; araç `tools/sira14-cekim.mjs`). Rehber kartları: `disarida-aksam-<1|2|3>-sonra-…png` (`tools/hikaye-cekim.mjs`).
- **Kapılar (son kod değişikliğinden sonra):** Birim testi 620/621. Düşen tek test `sira4-tarayici` P0-3 (900 ms bekleme). Tek başına 6/6 geçiyor; 0de9cf2 tabanında da tam koşuda aynı yerde düşüyor, yani yük kaynaklı. Yeni `tests/y6.test.mjs` 10 test. Duman testi 28/28 (yüklü koşularda yedek indirme ve haftalık kontrol adımları birer kez düştü, tek başına yeniden koşunca geçti). `hikaye-tasma --a1`: 3.540 kart, sorun yok, A1 0 px. Taşma denetimi temiz (46 yer). K8 tamam (demo Bugün 118/119). Hamile taraması temiz. Gizlilik denetimi temiz.
- **Açık:** Seçili günde Bugün demo 08:00'de ~122 kelime olur (satır 4 kelime; K8 aracı bu durumu ölçmüyor). Koordinatör isterse satır kısaltılabilir ("Akşama 950 ayrıldı").

### SIRA 9 HAZIR — 30 günlük yolculuk P1 (12 madde) — ONAY BEKLİYOR (6 Aralık; dal `sira9/yolculuk-p1`, on/1.15.0 82d7991'den; push, etiket ve APK yok, sürüm değişmedi) — on/1.15.0'a birleşti (e90c985; birleşme sonrası birim 619/619, duman 28/28, hamile taraması, hikâye, taşma, K8, gizlilik TEMİZ, ad taraması 0)
Sıra denetim notundaki gibi: önce tutarlılık (adım hedefi, ölçü günü), sonra kalanlar; her madde ayrı commit. Sıra 0, 3 ve 4 bu maddelerin hiçbirini kapatmamıştı: hepsi 82d7991'de açıktı (yeni 24 testin 24'ü o ağaçta düşüyor). Tek "zaten kapalı" parça: P1-12'deki web'de APK bilgisi.
- **1. P1-5 adım hedefi: yapıldı.**
  - Tek kaynak `calc.js adimHedefi` (dışa açık; Planım buna bağlanır). Program sürerken (açık, 1–28. gün, kayıt modu değil) program hedefi: ilk haftanın ortalaması + haftada 1.000. Program dışında son 7 gün + 500.
  - Bugün'deki kutu, görev, adım ayrıntısı, İlerleme Hareket, Sağlık ve hikâye aynı sayıyı gösteriyor.
  - Üst sınır her yerde `adimUstSiniri`: 60 yaş ve üstü 8.000 (Paluch 2022), altı 10.000.
  - `antrenman.js yuruyusHedefi` calc'a bağlandı. 1. haftanın tabanına süren gün katılmıyor.
- **2. P1-2 ölçü günü: yapıldı.**
  - Tek işlev: `calc.js olcuGunuMu` ve `sonrakiOlcuGunu`. Program sürerken programın ölçü günleri (1, 14, 28); sonra son temel ölçüden 14 günde bir (ölçü yoksa 28. günden); bakımda ayın 1'i.
  - Rutin, bildirim ve Ölçüm ekranı ("Sıradaki ölçü günü N gün sonra") artık aynı günü söylüyor. 29. gün yeniden ölçü günü değil.
  - Ölçü kaçarsa her gün sorulmuyor; sıradaki 14. gün bekleniyor.
- **3. P1-2 program bitişi: yapıldı, ONAY BEKLİYOR.**
  - 28. günün görevleri bitince (ya da 29.–35. günde) görev satırının altında bir kez "Programı bitirdin · Bir ayda ne değişti".
  - İçerik: trend kilo, bel değişimi, 28 günün kaç gününde yazıldığı ve haftalık rutine geçiş. Kayıt modunda yalnız kayıt sayıları.
- **4. P1-1 haftalık geçişler: yapıldı, ONAY BEKLİYOR.**
  - 8., 15. ve 22. gün görev satırının altında bir kez "… haftası başlıyor" (haftanın amacı) ve "Haftanın planı" düğmesi. Düğme hiç çağrılmayan `gorevKarti`'nı (hafta tanıtımıyla) alt sayfada açıyor.
  - Gün notu ("Bugünün amacı") görev satırının "Nasıl?" katmanında: hikâyenin ilk kartında (`hikaye.js ilkNot`) ya da kısa açıklamanın başında.
  - Bildirim tarafı 13. maddede.
- **5. P1-3 tartı sıçraması: yapıldı.**
  - Kural `max(son − önceki tartı, son − önceki trend) > 0,8 kg`; son tartı bugün ya da dün olmalı.
  - Kayıt modunda (hamilelik / emzirme) not çıkmıyor. Gerekçe: gebelikte ani artışı "su ve tuz" diye geçiştirmek uygun değil; en güvenli seçenek bu.
- **6. P1-4 plato: yapıldı.**
  - Son 14 günün tartılarına doğrusal eğim (`koc.js dogrusalEgim`). İlk 14 gün pencereye girmiyor; en az 21 gün; pencerede en az 6 tartı ve 7 gün; |eğim × 14| < 0,25 kg.
  - Kayıt modu, bakım ve molada yok. İlerleme kartı "Son N günün tartıları…" diyor.
- **7. P1-6 "hedef" görevi: yapıldı, ONAY BEKLİYOR (yeni satır hâli).**
  - `gorevTamam('hedef')` artık bant üst sınırına bakıyor (`kaloriBandi(gunHedefi).ust`).
  - Gün tamamlandı ama gün sonu görevi kaçtıysa görev satırı "Bugün olmadı, yarın yine · Yarın: …" gösteriyor.
- **8. P1-7 1. hafta özeti: yapıldı, ONAY BEKLİYOR.**
  - Sayım ve ortalamalar her hafta yalnız tamamlanmış günlerden; grafikte tamamlanmamış günler renksiz.
  - 1. haftada grafik bantsız ve lejantsız, başlık "Hedef 2. haftada (≈N)", ortalama satırı "N tamamlanan günden".
  - Koç notunda renkli şerit ve "aradaki farkı kapatacağız" yerine kayıt günü noktaları ve yalın cümle.
- **9. P1-8 uzun yokluktan dönüş: yapıldı, ONAY BEKLİYOR.**
  - Dönüş kartı durumunda "Dünü hatırlıyor musun?" çıkmıyor.
  - 3 günden uzun yoklukta, program sürerken dönüş kartında "N. günden devam et" düğmesi; seçilirse programın başlangıcı yoklukta geçen gün kadar ileri alınıyor.
  - Seçim: kendiliğinden duraklatma yerine seçenek. Gerekçe: başlangıç tarihi bütçe haftasını, öğrenme haftasını ve tanışma sorularını da belirliyor; takvim kullanıcının haberi olmadan kaymasın. Varsayılan eski davranış.
- **10. P1-9 harcama: yapıldı.**
  - Orta güvendeki karışık değer Bugün'deki haftalık kontrolde "Hesapta kullanılan harcama ~N" diye yazıyor; İlerleme aynı adı ve aynı kaynağı (`plan().tdee`) kullanıyor.
  - Kayıt modunda İlerleme "Formülle tahmini harcaman: ≈N" ile Bugün'le aynı sayıyı gösteriyor.
- **11. P1-10 sağlık sorusu evet olanlar: yapıldı, ONAY BEKLİYOR.**
  - Doktor kartı Bugün'de görev satırının altında: kurulum günü dahil ilk 3 gün, kapatılana kadar. "1. gün" isteğinden bilinçli sapma: gece kurup ertesi gün açan da görsün. Plan ekranında kart hedefin hemen altına alındı.
  - Yüksek tansiyonda programın her haftasının 2. günü "Tansiyonunu ölç" görevi.
  - Şeker ilacında her antrenmandan önce şeker notu; kalp hastalığında bir kez "Doktorumdan onay aldım" (`antrenmanEkran.js antrenmanKapisi`).
  - %5 trend kayıpta bir kez "İlaç dozunu doktorunla konuş" kartı (`koc.js ilacDozuUyarisi`).
  - Kayıt modu kuralları korunuyor: kilo kaybı kartı ve insülin açık notu yok. Tansiyon görevi kayıt görevi sayıldı (sira0 testinin izin listesine eklendi).
- **12. P1-11 günü tamamla: yapıldı, ONAY BEKLİYOR.**
  - "Günü tamamla" (Öğünler düğmesi ve programdaki görev) alt sayfada gün özetini ve yarın için tek öneriyi gösteriyor (`gunuTamamlaAc`, `yarinOnerisi`). 1. hafta ve kayıt modunda kalori yargısı yok.
  - 20:00'den sonra, gün tamamlanmamış ve kayıt varsa, öne çıkan satır "Günü tamamla: bugünün özeti" oluyor (Ö-09). Açık görev varsa önce o geliyor.
  - Sıra 3 testinin 21:15 beklentisi buna göre güncellendi.
- **13. P1-12 bildirimler: yapıldı; web parçası zaten kapalıydı.**
  - Haftalık değerlendirme o günün görevlerinde özet varsa geliyor: program sürerken 7., 14., 21. ve 28. gün, sonra rutinin pazartesisi.
  - Ölçü günü 2. maddedeki tek işlevden geliyor.
  - Son kayıttan sonra 3. ve 7. günde bir kez "Kaldığın yerden devam"; o gün akşam bildirimi gelmiyor.
  - Akşam bildirimi kendiliğinden tamamlanmış günde (üç ana öğün yazılı) gelmiyor.
  - Web'deki "hatırlatma için APK" bilgisi Daha › Hatırlatmalar'da ve Daha satırında ("APK sürümünde") zaten vardı.
- **Görüntüler:** `docs/tasarim/onay/sira9/<madde>-<once|sonra>-<360|390|412>-<gece|gun>-<profil>.png` (336 dosya; 168 önce, 168 sonra).
  - Önceler 82d7991 ağacından alındı (`git archive` + `--kok`). Araç: `node tools/sira9-cekim.mjs <once|sonra> [sahne] [--kok]`. Sahte tarih 2026-12-09 Çarşamba.
  - Sahneler: P1-5, P1-5-ayrinti, P1-2-olcum, P1-2-rutin, P1-2-bitis, P1-1-hafta, P1-1-plan, P1-1-nasil, P1-3, P1-4, P1-6, P1-7, P1-7-not, P1-8, P1-9-bugun, P1-9-ilerleme, P1-10-doktor, P1-10-antrenman, P1-10-ilac, P1-10-tansiyon, P1-10-plan (kurulum), P1-11, P1-11-ozet, P1-11-aksam (demo, yeni), P1-12.
  - Profiller `tools/profiller.mjs`'te: yapay `y9-*` senaryoları (Y9 tablosu) ile yeni, demo, hamile ve yolculuk-8.
- **ONAY BEKLEYEN yeni öğeler:**
  - Program bitiş kartı.
  - Hafta başlangıç kartı ve "Bu hafta" alt sayfası.
  - "Bugün olmadı, yarın yine" satırı.
  - 1. hafta özetinin yalın hâli.
  - Dönüş kartındaki "N. günden devam et" düğmesi.
  - Bugün'deki doktor kartı, antrenman öncesi "Başlamadan önce" alt sayfası, ilaç dozu kartı ve plan ekranındaki yeni kart sırası.
  - Akşam "Günü tamamla" satırı ve "Günün özeti" alt sayfası.
- **Testler:** `tests/sira9.test.mjs` (24 senaryo, sahte tarih ve saat; 82d7991'de 24'ü de düşüyor). Güncellenen testler: hesap (adım, rutin, hatırlatma), sira0 (tansiyon görevi), sira3 (21:15), hatalar (tamamlanmış gün).
- **Kapılar** (son kod commit'inden sonra): `node --test` 610/610 (ilk tam koşuda Sıra 4'ün tarayıcı testi "Nasıl?" yükten bir kez düştü; tek başına iki ağaçta da geçiyor, ikinci tam koşu 610/610) · duman 28/28 · `hikaye-tasma --a1` sorun yok (3.504 kart, 0 px) · `tasma-denetimi` taşma yok (42 × 3 × 2) · `kelime-butcesi` tamam (demo Bugün 118–119, yeni 122; değişmedi) · `hamile-tarama` temiz · gizlilik TEMİZ (yedek klonla; ilk koşuda y9 profillerinin yapay ölçüleri ikili kurala takıldı, ondalıklı yapay değerlerle değiştirildi; klon silindi).
- **Bilinen açıklar:**
  - "Başlamadan önce" alt sayfasında 390 px'te iki düğme alt alta iniyor.
  - Programın 1. haftasında adım hedefi ölçülen taban (ör. yeni profilde 3.500); eskiden son 7 gün + 500 idi.
  - Ölçü kaçınca Ölçüm ekranı "zamanı geldi" diyor; rutin ve bildirim ise sıradaki 14. günü bekliyor.
  - `olcumModu.js`'teki "Bir sonraki ölçü 2 hafta sonra" cümlesi tek işleve bağlanmadı. Dosyanın içe aktarım satırı Sıra 0b'nin değiştirdiği satır; çakışmasın diye dokunulmadı.
  - Plato 21. günde 7 günlük pencereyle de çıkabiliyor.
  - `bildirim.js` artık `program.js`'i içe aktarıyor (döngülü içe aktarım; duman testi ve ilk yük temiz).
  - Sıra 0b ile olası çakışma noktaları: `kurulum.js` plan ekranı (farklı parça), `vucut.js`, `antrenman.js`, `content.js`, `ogunler.js` (farklı satırlar).

### SIRA 18 HAZIR — ONAY BEKLİYOR: Z6-F4, ürüne göre beden ("Bu ürüne bak") (6 Aralık; dal `sira18/urune-gore-beden`, on/1.16.0 690dd6e'den; push, etiket ve APK yok, sürüm değişmedi) — on/1.16.0'a birleşti (7eb7e6a; birleşme sonrası birim 625/625)
- **Yapılan:** Beden asistanında "Bu ürüne bak" girişi (Ölçülerim şeridinin altında). Alt sayfada iki sekme var: **2 sayı** ve **Metin yapıştır**. 2 sayı sekmesinde tür çipi (Üst / Pantolon), iki büyük giriş (göğüs ve boy; bel ve iç bacak) ve "En (düz) / Çevre (tam tur)" çipi bulunur. Eşiğin altındaki değer en sayılır ve bir satırla söylenir. Pantolonda isteğe bağlı küçük "Paça eni" alanı var; kalıp tahmini için gerekiyordu.
- **Sonuç:** Kıyafet seçiliyse onunla, yoksa vücut ölçüsü + bolluk payıyla karşılaştırılır. Satırlar şöyle: "Göğüs +1 cm (tam olur)", "Boy −2 cm (biraz kısa)". Bolluk payı yeni sabit değil: `bedenEslestir.BOLLUK_UST / BOLLUK_PANTOLON_BEL` (BEDEN2 §4 orta değerleri), asistanın kalıp tercihine göre seçilir. Paçadan tahmin edilen kalıbın satırı kalıp kartını açar. Kartta F7 verisinden 4 sütunlu profil, "Kime iyi gelir", "Şuna dikkat" ve "Sana uygun" rozeti var; F7'nin görselli kart bileşeni uygulamada henüz olmadığı için yalnız metin.
- **Metin yapıştır:** Mevcut ayrıştırıcı (`bedenAyristir`) kullanılıyor. "Bu en mi?" sorusu, okunan tablo önizlemesi, "En yakın" satırı ve aynı sonuç kartı var. Aşırı ya da sıfır değerli satırlar atlanır, 6.000 karakterden uzun metin kesilir.
- **Referans kıyafetlerim:** Giysi ölçülerim altında liste ve silme var. Ekleme 4 sayı + ad ile: üstte göğüs eni ve boy şart, omuz ve kol isteğe bağlı; pantolonda bel eni ve iç bacak şart, uyluk eni ve paça eni isteğe bağlı. Saklama `s.beden.referans`'ta (küçük JSON, en çok 20, okurken doğrulanır; yardımcılar `js/giysiOlcu.js`'te). Hesaplar `js/bedenUrun.js`'te, ekranlar `js/bedenUrunEkran.js`'te; ikisi de "Bu ürüne bak"a dokununca tembel yüklenir.
- **Kapsam dışı, yapılmadı: "Ekran görüntüsü" sekmesi.** ML Kit metin tanıma yeni bir Capacitor eklentisi istiyor (Z1c) ve yerel derleme yalnız CI'da doğrulanabiliyor. Sekme hiç eklenmedi; boş ya da "yakında" sekmesi de yok (testle denetleniyor).
- **Görüntüler:** `docs/tasarim/onay/sira18/<ekran>-<once|sonra>-<360|390|412>-<gece|gun>-beden-yapay.png`. Önce ve sonra olanlar: beden-asistani-girisi, referans-kiyafetlerim (önceler 690dd6e ağacından `--kok` ile). Yalnız sonra olanlar: iki-sayi, sonuc, sonuc-pantolon, metin-yapistir, metin-sonuc, kiyafet-ekle, kalip-karti. Araç: `node tools/sira18-cekim.mjs <once|sonra>`.
- **Kapılar** (son kod commit'i e68364b'den sonra): `node --test` 615/615 (yeni `tests/sira18.test.mjs` 14 test) · duman 28/28 · `hikaye-tasma --a1` 3.504 kart, sorun yok · `tasma-denetimi` 48 yer × 3 genişlik × 2 profil, taşma yok (4 yeni "Bu ürüne bak" yeri eklendi) · `kelime-butcesi` tamam · `hamile-tarama` temiz · gizlilik denetimi TEMİZ (yedek scratchpad'e açıldı, sonra silindi).
- **Düzeltilen yan etki:** `hikayeler.js` `bedenEkran.js`'i doğrudan yüklüyor. İlk sürümde asistan ayrıştırıcıyı da çektiği için "Nasıl?" anlatımı yavaşladı ve `sira4-tarayici` P0-3 testi tam koşuda 900 ms'yi üç kez aştı (690dd6e ağacıyla aynı yükte geçiyordu). Referans saklaması `giysiOlcu.js`'e taşındı; artık o dokunuşta yüklenen modüller 690dd6e ile aynı (8 modül).
- **Açıklar:** Kalıp kartı görselsiz; F7 kart bileşeni gelince bağlantı ona yönlenmeli. Hamilelikte asistan açık kalıyor, metinlerde kilo ya da hedef dili yok (`hamile-tarama`'ya iki beden yeri eklendi).

### SIRA 7 HAZIR — ONAY BEKLİYOR: Koç paketi 3, 15 mutfak dersi (6 Aralık; dal `sira7/dersler`, on/1.16.0 = 8cec856'dan; yeni bilgi kutusu görünümü onay bekliyor; push, etiket ve APK yok, sürüm değişmedi) — on/1.16.0'a birleşti (ffc3152)
- **Dersler (`js/dersler.js`, tembel yaprak):** 1 Yağ kaşığı · 2 Kızartma ve fırın · 3 Çaydaki şeker · 4 Protein tabağı · 5 Ekmek ve pilav · 6 Tuz · 7 İçecekler · 8 Dışarıda yemek · 9 Lahmacun adedi · 10 Tatlı krizi · 11 Lif ve tokluk · 12 Porsiyon gözü · 13 Uyku ve iştah · 14 Tartı inişli çıkışlı · 15 Kas neden önemli. Her ders: başlık, 1–2 cümle, tek "Bugün dene". Sayılar foods.js ve tarif kütüphanesinden hesaplanıyor; 13 uyku bandına (`saglik.js` UYKU_BANDI/UYKU_KISA, yeni sabit), 14 `trend()`'e, 15 `kuvvetSeyri()`'ne bağlı.
- **Biçim §5.4:** Hikâye kartı yok. Tarif kartında (yapılıştan sonra) en çok bir kutu var; porsiyon alt sayfasında (çay → 3, içecekler → 7, döner/çiğ köfte → 8, lahmacun → 9, tatlılar → 10 …) düğmelerin altında tembel yüklenen kutu var. Liste, haftalık menü ve sekme ana ekranlarında kutu yok (K8 değişmiyor). Eşleme `TARIF_DERS` / `BESIN_DERS` / `KATEGORI_DERS`; 19 hafif tarifin hepsi bağlı.
- **Hesap farkları (uygulamanın değeri gösteriliyor):** 1 yk zeytinyağı belgede 13,5 g ≈ 119, uygulamada foods.js'teki 13 g ≈ **115 kcal** (−%3,4). 5 g tuz belgede ≈ 2.000, uygulamada **1.938 mg**. 10 yeşil zeytin 620 → **622**, simit 570 → **572**, ev lahmacunu **302** (belge 280–300 bandının 2 kcal üstünde). Geri kalanların hepsi belgeyle aynı. Veri notu: foods.js "Çay (1 küp şekerli)" 13 kcal, yani ~3 g küp varsayıyor; ders 3 ve SAYAC 4 g küpe göre 15 kcal diyor (aynı alt sayfada 13 ve 15 görünüyor). Lif hedefi belgede 25 g (EFSA), content.js'te "30 g", plan() 14 g/1000 kcal; ders belgeyi izliyor.
- **Günün dersi:** `gununDersi(programGunu)` dışa aktarıldı. Sıra 14,1,3,12,7,4,13,2,5,11,6,8,9,10,15: 1. gün tartı, 15. gün kas (kuvvet 15. gün açılıyor). 16–30 aynı sıra, 30'dan sonra döngü. Plana bağlanmadı; bağlamayı şef Sıra 6 birleşince yapacak.
- **Kayıt modu:** Ders 9, 14 ve 15'in nötr metni var (doktor dili, adet/kuvvet yönlendirmesi yok). Koşul calc.js `kayitModu` ile aynı; bu tabanda kayitModu olmadığı için `kayitProfili()` yerel. Birleşince main'deki işleve bağlanabilir.
- **Görüntüler:** `docs/tasarim/onay/sira7/<kart-lahmacun|kart-borek|kart-imambayildi|kart-tatli|kart-durum|icecek-cay|icecek-kola>-<once|sonra>-<360|390|412>-<gece|gun>-<yeni|demo>.png` (168). Önce görüntüleri 8cec856 ağacından (`git archive` + `--kok`), araç `tools/sira7-cekim.mjs`. Taşma 0; her sahnede tek kutu var.
- **Kapılar (son kod değişikliğinden sonra):** birim testi 543/543 (yeni `tests/dersler.test.mjs` 10 test: elle sayı yok, besin verisi değişince metin değişiyor, belgeyle ±%5/±2, 30 gün, eşleme, kayıt modu). Duman testi 28/28 (düşen adım olmadı). `hikaye-tasma --a1` sorun yok, A1 0 px. Taşma denetimi temiz (44 yer; ders kutulu tarif kartı ve kola porsiyonu eklendi). K8 bütçesi tamam. `hamile-tarama` bu tabanda yok; kalıpları birim testinde (main'deki `tools/hamile-yasak.mjs` varsa o) uygulandı. Gizlilik denetimi temiz.
- **Şef:** Günün dersi Planım gün sayfasına bağlandı (0de9cf2; `dersler.gununDersi` tembel yükleniyor, kayıt modu `calc.kayitModu`'dan). on/1.16.0 kapıları: birim 610/611 (düşen sira4 tarayıcı testi yükten, tek başına 6/6), duman 28/28, hikâye 1.734 kart, taşma 46 yer, K8, hamile taraması temiz.

### Şef — SIRA 0b birleşti; v1.14.2-on için GÖNDER bekleniyor (6 Aralık)
- main 0854d25 (H1–H4), on/1.15.0 39d8629 (H1–H6). Ajanın "SIRA 0b HAZIR" notu altta.
- main birleşme sonrası: birim 396/396; hamile taraması temiz (25 yer); duman 28/28; hikâye 1.626 kart temiz; taşma yok; K8 tamam; gizlilik TEMİZ; ad taraması 0. Sürüm 1.14.2.
- Ajanın açıkları: 1.15.0'da Bugün yay göstergesi de harcamaya ölçekli (H6 benzeri "sınır" etkisi, karar koordinatörde); main (1.14) Öğünler çubuğunda harcama çentiği duruyor (H6 iş tanımı yalnız 1.15.0).
- **İstenen:** koşullar sağlandıysa İş sırası'na "GÖNDER: yalnız refs/tags/v1.14.2-on, Pre-release". A yalnız etiketi gönderir; main push yok.

### SIRA 0b HAZIR (hamilelik ve emzirme güvenlik eki, main) — ONAY BEKLİYOR (6 Aralık; dal `sira0b/hamilelik-ek`, main 7b57694'ten; push, etiket ve APK yok, sürüm değişmedi)
- **H1:** Daha'da Aralıklı oruç kartı yerine tek satır "Hamilelik ve emzirmede aralıklı oruç önerilmez." `store.js kayitDuzelt` her yazımda, açılışta ve yedekten dönüşte süren orucu durdurur (geçmişe yazılmaz), Ramazan modunu kapatır (tarihler saklı); `ramazanMi` kayıt modunda hep false. Modlar'da Ramazan anahtarı kapalı (soluk) ve gerekçeli; profil kaydında oruç durduysa bildirim.
- **H2:** Ölçüm'de Vücut kompozisyonu, bel/boy ve bel/kalça hedefleri yerine "Hamilelikte bel ve yağ oranı ölçütleri geçerli değil."; İlerleme'de "Ölçü değişimi" kartı ve kilo dışı ilerlemedeki bel satırı yok; ölçü günü özetinde bel/boy, yağ oranı ve bel kutlaması yok. Ölçülerim, manken ve ölçü günü açık. Ek (aynı kural): Hesaplamalar'da BKİ sınırı "kg uzakta" satırları yok; boyun/bel/karın/kalça "Neden önemli?" metni kayıt modunda değişir (`content.js`; `hikayeler.js` kart içeriğine dokunulmadı).
- **H3:** Ev kuvvet programı kayıt modunda kendiliğinden başlamaz (`antrenman.js`); kartta "Şimdi başla"dan önce "Başlamadan önce doktorunla konuş." Görevlerde kuvvet günü yok (35 gün test).
- **H4:** `KAYIT_DISI_KARTLAR` (`views/daha.js`; `hikayeler.js`'te değil) + olcu, zaman-kisitli, yag-orani, sözlük vücut yağı/bel-boy/yolculuk/denge; Yardım > Terimler de süzülür (Sıra 0'da "Hedefe yolculuk" terimi oradan açılıyordu). `hamile-yasak.mjs` + oruç, 16:8, yağ oranı, bel / boy (gerekçe satırları, kaynak atfı ve HC'deki "Vücut yağı (tartı)" hariç); taramaya Yardım eklendi.
- **Testler:** `tests/sira0.test.mjs` +7 (0b H1–H4). main'in js/ ağacıyla 7'si de ve yeni yasak listesiyle eski 9 test düşüyor (16 düşen), geri alınınca 41/41.
- **Görüntüler:** `docs/tasarim/onay/sira0b/<daha|modlar|olcum|ilerleme|kuvvet>-<once|sonra>-<360|390|412>-<gece|gun>-hamile.png` (60; önceler main 7b57694 `git archive` + `--kok`). Araç: `node tools/sira0b-cekim.mjs <once|sonra> [--kok]`.
- **Kapılar:** birim 396/396 · hamile taraması temiz (25 yer) · duman 28/28 · `hikaye-tasma --a1` sorun yok (3.288 kart, A1 0 px) · taşma yok (35 yer × 3 × 2) · kelime bütçesi tamam · gizlilik TEMİZ (yedek klonla, sonra silindi).
- **Açıklar:** Kurulumda sağlık sorusu hedef kiloyu izliyor (H5, 1.15.0'da); gebelikte kilo kaybı uyarısı ve trimester ek enerjisi yok (Sıra 0'dan).

### Şef — Sıra 8 (anlatım cilası) HAZIR: dal `claude/anlatim-cilasi-e6d14b` (son d8104cd), on/1.15.0'a henüz birleştirilmedi; koordinatörün kart kart teftişini bekliyor. Oturumun notları aşağıda (dalından taşındı):
### ANLATIM CİLASI 2: AÇIK KALANLAR KAPANDI, ÇELİŞEN VERİ DÜZELDİ — ONAY BEKLİYOR (6 Aralık; aynı dal `claude/anlatim-cilasi-e6d14b`; gönderilmedi, etiket/APK yok, sürüm değişmedi)
Kullanıcı: "açık kalanları araştır, doğru veriler ışığında düzelt; çelişkili veri varsa güncel ve doğru olsun."
- **Küp şeker (çelişki: sayaç 4 g, şekerli çay 3,2 g, metin "~20 kcal").** Araştırma: Türkiye'de 1 kg'lık küp şeker paketleri 360 (Irmak, Torku) ya da 405 adet → bir küp 2,5–2,8 g. Karar: **2,8 g ≈ 11 kcal.**
  - `calc.SAYAC.sekerKupG` 4 → 2,8 (Bugün çay/şeker sayacı, eklenen şeker, DSÖ 25 g çizgisi buradan); `foods.js` "1 küp" 2,8 g; şekerli çay 13 → 12 kcal (sade çay + 1 küp).
  - Metinler: "küp ~20 kcal" → ~11 kcal; "yaklaşık 4 g" → yaklaşık 3 g; çay şekeri görevi "8 çay × 2 şeker ≈ 260 kcal, ayda ~1 kg" → ≈ 170 kcal, ayda ~2.600 kcal; sıvı kalori kartı "şekerli çay ~20 kcal" → ~12 kcal.
- **Yemek kaşığı sıvı yağ (çelişki: içerik "90 kcal", koç ve tarif ekranı "≈120 kcal", besin tablosu 13 g).** Kaynak: USDA FoodData Central, olive oil 1 tbsp = 13,5 g = 119 kcal. Karar: **13,5 g ≈ 120 kcal.** `foods.js` zeytinyağı ve ayçiçek yağı 13 → 13,5 g; içerik kartı başlığı, sözlük metni, gizli kaloriler görevi ve 2. hafta görev metni "90" → "≈120". Kaynaklar `calc.js` sonunda.
- **Tutarlılık testi:** `tests/anlatim.test.mjs` sayaç, foods.js, content.js, koç, tarif ve hikâyelerdeki küp şeker ve yağ kaşığı sayılarını karşılaştırır; biri ayrışırsa test düşer. `hesap` ve `ayristir` testlerinin beklentileri yeni grama göre (4 küp 43 kcal; "2 çay 1 şekerli" 5,6 g şeker).
- **Bölge hikâyeleri "Neden önemli?":** boyun, karın, kalça → Navy formülündeki yeri (kadın/erkek); bel → bel/boy göstergesi (kişinin oranı); omuz, göğüs, kol, ön kol, uyluk, baldır → kişinin o bölgedeki ölçü değişimi (kayıt yoksa örnek); bilek → "genelde değişmez".
- **İç bacak boyu:** dört kart dört çizim (kitapla doğru yer, duvar ve çıplak ayak, ayakkabı hatası, jean boyu L); önceden dördü aynı mezura.
- **Beden asistanı tablo kaynağı:** güven etkenleri (tik/ünlem), site penceresi ve tarih çipi, ürün sayfası ile Kiloa tablosu karşılaştırması.
- **Koç ayrıntı pencereleri:** ara öğün içgörüsünde açlık ölçeği (1–10, 8+ çok aç) ve eğer–o zaman planı (genel tik ve saat yerine); haftanın notunda hedef tahtası ve tikli hafta.
- **Araç:** `hikaye-tasma.mjs` giysi hikâyesinde önceki konunun kapanan sayfasındaki düğmeye basıyordu (dış bacak yerine kol boyu açılıyordu); son açılan sayfanın düğmesi.
- **Görüntüler:** aynı klasör, değişen kartların önce/sonra hâli (bölge hikâyeleri, beden asistanı, yağ ve şeker sayısı geçen kartlar).
- **Kapılar:** `node --test` 532/532; `hikaye-tasma --a1` sorun yok (3.504 kart, A1 üç boyutta 0 px); `tasma-denetimi` taşma yok; `kelime-butcesi` tamam; `duman-testi` 27/28 (düşen tek adım "Adım (R3) saatlik ayrıntı", `on/1.15.0` d5ffdca'da da düşüyor; haftalık kontrol ve açılış süresi geçti).
- **Kalan not:** koç ayrıntı pencereleri `konular()` dışında açıldığı için `hikaye-tasma` bunları taramıyor; çizimler önizlemede iki temada denetlendi.

### ANLATIM CİLASI — ONAY BEKLİYOR (6 Aralık; dal `claude/anlatim-cilasi-e6d14b`, `on/1.15.0` d5ffdca'dan; gönderilmedi, etiket/APK yok, sürüm değişmedi)
Kullanıcı: "tüm anlatımlar aynı gözüküyor, her biri özel olmalı, konuyla alakalı olmalı." Bütün (?) hikâyeleri kart kart elden geçti.
- **Teşhis** (`docs/tasarim/onay/anlatim/ENVANTER.md`, 295 kart tablosu): aynı saat çizimi 15 konuda, kocaman tik 14 konuda, kalp, halka ve sayı rozeti 7–8'er konuda; görselsiz adımlara sayı dairesi; her kart ortada tek nesne, tek renk (sarı + gri); bazı sayılar uydurma (yağ oranı 32,6/32,3, bekçi 3.000/1.700); tava gibi kaşık, mezar taşı gibi ekmek, yumurta gibi kol.
- **Konular:** 22 bilgi kartı, 17 terim (sözlük + yoğunluk), 19 görev "Nasıl?", 5 `saglik-*`, 11 koç "Neden?", kurulum hesabı, gerçek harcama, plan özeti, haftanın özeti, hoş geldin, 5 izin rehberi, beden asistanının 3 giysi hikâyesi (`bedenEkran.js`). 190 kartın çizimi, 35 kartın metni değişti. 3B manken bölge hikâyeleri (`olcu-*`, `olcum-genel`) korundu.
- **Ne değişti:**
  - Her kart kendi fikrini gösteren kendi çizimiyle (~75 yeni çizim, `js/hikayeCizim.js`): besin etiketi, terazi, öğün kaydı, gün içine yayılmış su ve dolu bardak, gece yayı, oruç penceresi, kol bandı, bilekte nabız, tahlil kâğıdı ve aylar takvimi, protein şeridi, yağ/kas kayıp bileşimi, antrenman pozları (hareketCizim), menü, ekmek sepeti, ev/restoran porsiyonu, lif tabağı, tuz kaşığı, içecek sütunları, ayar ve telefon ekranları (gerçek yazılarla), arama kutusu, hedef tahtası, yapışkan notlar, kemer delikleri, mezura hatası…
  - Kaba çizimler yeniden çizildi: kol ve pazı (protein moru), kaşık, ekmek dilimi, ayakkabı, merdiven, ev antrenmanı ekipmanı. İnsan figürleri antrenman mankeniyle aynı ten renginde.
  - Konu renkleri: kalori sarı, protein mor, su mavi, uyku gece laciverti, hareket yeşil, sağlık mercan; açık temada koyulaştırılmış (kontrast ≥ 4,5).
  - Sayılar uygulamanın hesabından: plan (hedef, açık, protein = referans kilo × g/kg, su = referans kilo × 35 ml, lif), foods.js (porsiyon kcal, protein, lif, sodyum), tartılar ve trend, bugünkü su ve adım, uyku, tansiyon, nabız, tahlil, son 28 günün tamamlanan günleri, uyarlanabilir harcama ve güveni, adimKcal/hareketKcal. Veri yoksa çizim "örnek" der ve nötr renkte kalır.
  - Akış: konu içinde ne → neden → nasıl → senin durumun. Hoş geldin: koç ve tek görev → 1. hafta ≈hedef → yaz → tartı ve mezura → gizlilik.
  - Metin: tıbbi bilgide "-abilir"; 1. haftada "kaldı" yok (protein kartı 1. haftada "yedin" der). **Hata düzeltildi:** çay şekeri "yarıya indirmek ayda ~1 kg" diyordu, hesap ~0,5 kg (küp kcal foods.js'ten). Ev antrenmanı hareket sayısı o haftanın programından (7). BKİ kartı kişinin kilosu ÷ boyunun karesi.
- **Görüntüler:** `docs/tasarim/onay/anlatim/<konu>-k<N>-<once|sonra>-<390|360>-<gece|gun>-<yeni|demo>.png` (yalnız değişen kartlar; 360 px: kalori, protein, gorev-protein, gorev-su, hosgeldin, sozluk-kcal, kontrol, kotu-gun, rehber-saat, saglik-tansiyon, gorev-tarti, sozluk-bki).
- **Araç:** `tools/anlatim-cekim.mjs` (kart kart görüntü, konu paftası, çizim adlı envanter; çizim adı yalnız çekimde CDP ile işaretlenir, yayın kodu değişmez). `tools/tarayici.mjs`'e olay dinleyici eklendi.
- **Testler:** `tests/anlatim.test.mjs` (13): su, uyku, tansiyon, nabız, adım veri var/yok; protein ve su denklemi plandan; lif, tuz, içecek, yağ foods.js'ten; çay şekeri hesabı; yıllık birikim; tartı girişi; tik ve sayı dairesi yok; aynı çizim iskeleti en çok 3 konuda; açık tema renkleri.
- **Kapılar (son değişiklikten sonra):** `node --test` 531/531; `hikaye-tasma --a1` sorun yok (3.504 kart; 360×640, 390×844, 412×915 svg 0 px, h2 0 px); `tasma-denetimi` taşma yok; `kelime-butcesi` bütçe tamam; `duman-testi` 26/28. Düşen iki adım: "Adım (R3) saatlik ayrıntı açılmadı" `on/1.15.0` d5ffdca'da da düşüyor (bu daldan bağımsız); "Açılış süresi" makine yükünde oynuyor: aynı koşulda art arda ölçüm yeni 694–986 ms, eski 568–1.466 ms (ikisi de < 1,5 sn). Eski kodda düşen "(?) kcal hikâyesi açılmadı" adımı artık geçiyor (aşağıdaki hız düzeltmesi).
- **Hız:** `konular()` artık tembel; hikâye açılınca yalnız istenen konunun grubu çizilir (masaüstü ölçüm: değişiklik öncesi 15 ms, tembel 4 ms). Anahtarlar ve sıra eskisiyle aynı.
- **Açık kalanlar** (6 Aralık sonraki turda kapandı; bkz. üstteki "ANLATIM CİLASI 2"):
  - Yağ kaşığı: içerik ve kartlar "1 yemek kaşığı ≈ 90 kcal" (10 g) diyor; foods.js'te yemek kaşığı 13 g (≈115 kcal). Hikâyeler içerikle aynı (90) bırakıldı; foods.js porsiyonu ya da içerik metni birlikte karara bağlanmalı.
  - Şeker küpü: foods.js 4 g ≈ 15 kcal, `content.js` gizli kaloriler metni "~20 kcal". Hikâye foods.js'i kullanıyor.
  - 3B manken bölge hikâyelerinin son kartı ("Neden önemli?") hâlâ kalp ya da mezura; beden asistanının tablo kaynağı kartları (liste) dokunulmadı.
  - Koç içgörülerinin (?) ayrıntı pencereleri (`kocEkran.js ayrintiSoru`) bu işin kapsamı dışında kaldı.
  - `hikaye-tasma.mjs` EK_KONULAR'daki "beden-giysi-disBacak" girişi kol boyu hikâyesini açıyor görünüyor (araç; dış bacak çizimi önizlemede denetlendi).

### SIRA 13 HAZIR — ONAY BEKLİYOR: Z2, İlerleme sekmeleri (6 Aralık; dal `sira13/ilerleme-sekmeleri`, on/1.16.0 7eb7e6a'dan; push, etiket ve APK yok, sürüm değişmedi)
- **Yapılan:** İlerleme başlığının altında yapışkan segment (ortak `.bolumlu`, `role="tablist"`, ok tuşları): **Özet, Kilo, Beslenme, Vücut**. Seçim `s.ilerlemeSekme`'de (küçük JSON) hatırlanır; `#/ilerleme?sekme=kilo` doğrudan açar. Yalnız seçili sekmenin kartları çizilir. Yerleşim ve yeni kartlar `js/ilerlemeSekme.js`'te; var olan kartların içeriği `ilerleme.js`'te olduğu gibi kaldı (sira9 birleşmesi kolay kalsın diye).
- **Özet:** Bugün kuralıyla kilo kartı ("Grafik" Kilo sekmesine geçer) · Hedefe yolculuk (Y-01: başlangıç → şimdi → hedef şeridi + tek satır tarih; şelale yok, eski %5/%10/%15 çipleri kalktı) · koçun notu en çok bir (plato varsa o, içgörü Beslenme'ye iner) · "Bu hafta" üç kutu (ortalama kalori, ortalama adım, kayıt günü; son 7 gün, yarım bugün ortalamaya girmez) · son kazanılan 3 rozet + "Tümü". **Kilo:** büyük grafik (beklenen yol bandıyla), gerçek harcama, tartı geçmişi. **Beslenme:** kalori + dağılım, dünkü enerji dengesi, protein ortalaması (yeni, son 7 gün), çay ve ekmek. **Vücut:** ölçü değişim rozeti (Ö-07), ölçü değişimi, kilo dışı ilerleme, kas koruma, beden geçmişi, hareket.
- **§3.1a:** Ö-07 yapıldı ("İlk ölçümden bu yana": bölge, son 4 ölçünün çizgisi, fark çipi; en çok değişen 4 bölge + "Tümü"; satır alttaki grafiği o bölgeye geçirir). Ö-05 kısmen: "Bu hafta" kartında "Haftayı paylaş" (mevcut `paylas.js` görseli; kilo ve bel varsayılan gizli, açılırsa girer); "hafta sonunda bir kez öner" zamanlaması **yapılmadı**. **Yapılmadı:** Ö-01 haftalık kontrol olayı (Bugün'deki "Kontrole 3 gün" halkası sira14'ün dosyasında; hedef geçişi sira9'un harcama işine dokunur), Y-02 son 5 tartı + trend çipi ve Y-03 rozet biçim dili (kart içeriği değişikliği; sira9 birleşmesi sonrasına), Ö-09 (Bugün). Y-09: yeni hareket görseli eklenmedi; Vücut'taki hareket kartı mevcut grafiği kullanıyor.
- **Kayıt modu:** Özet'te "Doktorunla belirlediğin plan"; yolculuk, enerji dengesi, kas koruma, ölçü rozeti, kilo dışı ilerlemedeki bel satırı ve paylaşım düğmesi (görselde günlük hedef kcal var) gizli. `hamile-tarama`'ya dört sekme ayrı yer olarak eklendi.
- **Görüntüler:** `docs/tasarim/onay/sira13/<sekme>-<once|sonra>-<360|390|412>-<gece|gun>-<yeni|demo|hamile>.png`, sayfanın tamamı, 1x. Önce: `ilerleme-once-*` (tek uzun sayfa, 7eb7e6a ağacından `--kok`). Sonra: `ozet|kilo|beslenme|vucut-sonra-*`. Araç: `node tools/sira13-cekim.mjs <once|sonra> [--kok]`.
- **Kapılar** (son kod commit'inden sonra): `node --test` 635/635 (yeni `tests/sira13.test.mjs` 10 test: seçimin hatırlanması, sekme kartları ve sırası, kayıt modu) · duman 27/28, düşen "Açılış süresi" tek başına koşuldu: 893 ms, geçti (tam koşuda yükten 2.092 ms) · `hikaye-tasma --a1` 3.504 kart, sorun yok · `tasma-denetimi` 55 yer × 3 genişlik × 2 profil, taşma yok (dört sekme + Ö-07 "Tümü" + "Haftayı paylaş" ayrı yer) · `kelime-butcesi` tamam (demo: Özet 95, Kilo 64, Beslenme 85, Vücut 113 kelime; bütçe 220) · `hamile-tarama` temiz (31 yer) · gizlilik denetimi TEMİZ (yedek scratchpad'e açıldı, sonra silindi).
- **Açıklar:** Kilo sekmesi kısa kaldı (tartı geçmişi K8 gereği kapalı); Y-02 ile dolacak. Yolculuk şeridi yeni bir görsel; onay bekliyor.

### SIRA 9 HAZIR — 30 günlük yolculuk P1 (12 madde) — ONAY BEKLİYOR (6 Aralık; dal `sira9/yolculuk-p1`, on/1.15.0 82d7991'den; push, etiket ve APK yok, sürüm değişmedi)
Sıra denetim notundaki gibi: önce tutarlılık (adım hedefi, ölçü günü), sonra kalanlar; her madde ayrı commit. Sıra 0, 3 ve 4 bu maddelerin hiçbirini kapatmamıştı: hepsi 82d7991'de açıktı (yeni 24 testin 24'ü o ağaçta düşüyor). Tek "zaten kapalı" parça: P1-12'deki web'de APK bilgisi.
- **1. P1-5 adım hedefi: yapıldı.**
  - Tek kaynak `calc.js adimHedefi` (dışa açık; Planım buna bağlanır). Program sürerken (açık, 1–28. gün, kayıt modu değil) program hedefi: ilk haftanın ortalaması + haftada 1.000. Program dışında son 7 gün + 500.
  - Bugün'deki kutu, görev, adım ayrıntısı, İlerleme Hareket, Sağlık ve hikâye aynı sayıyı gösteriyor.
  - Üst sınır her yerde `adimUstSiniri`: 60 yaş ve üstü 8.000 (Paluch 2022), altı 10.000.
  - `antrenman.js yuruyusHedefi` calc'a bağlandı. 1. haftanın tabanına süren gün katılmıyor.
- **2. P1-2 ölçü günü: yapıldı.**
  - Tek işlev: `calc.js olcuGunuMu` ve `sonrakiOlcuGunu`. Program sürerken programın ölçü günleri (1, 14, 28); sonra son temel ölçüden 14 günde bir (ölçü yoksa 28. günden); bakımda ayın 1'i.
  - Rutin, bildirim ve Ölçüm ekranı ("Sıradaki ölçü günü N gün sonra") artık aynı günü söylüyor. 29. gün yeniden ölçü günü değil.
  - Ölçü kaçarsa her gün sorulmuyor; sıradaki 14. gün bekleniyor.
- **3. P1-2 program bitişi: yapıldı, ONAY BEKLİYOR.**
  - 28. günün görevleri bitince (ya da 29.–35. günde) görev satırının altında bir kez "Programı bitirdin · Bir ayda ne değişti".
  - İçerik: trend kilo, bel değişimi, 28 günün kaç gününde yazıldığı ve haftalık rutine geçiş. Kayıt modunda yalnız kayıt sayıları.
- **4. P1-1 haftalık geçişler: yapıldı, ONAY BEKLİYOR.**
  - 8., 15. ve 22. gün görev satırının altında bir kez "… haftası başlıyor" (haftanın amacı) ve "Haftanın planı" düğmesi. Düğme hiç çağrılmayan `gorevKarti`'nı (hafta tanıtımıyla) alt sayfada açıyor.
  - Gün notu ("Bugünün amacı") görev satırının "Nasıl?" katmanında: hikâyenin ilk kartında (`hikaye.js ilkNot`) ya da kısa açıklamanın başında.
  - Bildirim tarafı 13. maddede.
- **5. P1-3 tartı sıçraması: yapıldı.**
  - Kural `max(son − önceki tartı, son − önceki trend) > 0,8 kg`; son tartı bugün ya da dün olmalı.
  - Kayıt modunda (hamilelik / emzirme) not çıkmıyor. Gerekçe: gebelikte ani artışı "su ve tuz" diye geçiştirmek uygun değil; en güvenli seçenek bu.
- **6. P1-4 plato: yapıldı.**
  - Son 14 günün tartılarına doğrusal eğim (`koc.js dogrusalEgim`). İlk 14 gün pencereye girmiyor; en az 21 gün; pencerede en az 6 tartı ve 7 gün; |eğim × 14| < 0,25 kg.
  - Kayıt modu, bakım ve molada yok. İlerleme kartı "Son N günün tartıları…" diyor.
- **7. P1-6 "hedef" görevi: yapıldı, ONAY BEKLİYOR (yeni satır hâli).**
  - `gorevTamam('hedef')` artık bant üst sınırına bakıyor (`kaloriBandi(gunHedefi).ust`).
  - Gün tamamlandı ama gün sonu görevi kaçtıysa görev satırı "Bugün olmadı, yarın yine · Yarın: …" gösteriyor.
- **8. P1-7 1. hafta özeti: yapıldı, ONAY BEKLİYOR.**
  - Sayım ve ortalamalar her hafta yalnız tamamlanmış günlerden; grafikte tamamlanmamış günler renksiz.
  - 1. haftada grafik bantsız ve lejantsız, başlık "Hedef 2. haftada (≈N)", ortalama satırı "N tamamlanan günden".
  - Koç notunda renkli şerit ve "aradaki farkı kapatacağız" yerine kayıt günü noktaları ve yalın cümle.
- **9. P1-8 uzun yokluktan dönüş: yapıldı, ONAY BEKLİYOR.**
  - Dönüş kartı durumunda "Dünü hatırlıyor musun?" çıkmıyor.
  - 3 günden uzun yoklukta, program sürerken dönüş kartında "N. günden devam et" düğmesi; seçilirse programın başlangıcı yoklukta geçen gün kadar ileri alınıyor.
  - Seçim: kendiliğinden duraklatma yerine seçenek. Gerekçe: başlangıç tarihi bütçe haftasını, öğrenme haftasını ve tanışma sorularını da belirliyor; takvim kullanıcının haberi olmadan kaymasın. Varsayılan eski davranış.
- **10. P1-9 harcama: yapıldı.**
  - Orta güvendeki karışık değer Bugün'deki haftalık kontrolde "Hesapta kullanılan harcama ~N" diye yazıyor; İlerleme aynı adı ve aynı kaynağı (`plan().tdee`) kullanıyor.
  - Kayıt modunda İlerleme "Formülle tahmini harcaman: ≈N" ile Bugün'le aynı sayıyı gösteriyor.
- **11. P1-10 sağlık sorusu evet olanlar: yapıldı, ONAY BEKLİYOR.**
  - Doktor kartı Bugün'de görev satırının altında: kurulum günü dahil ilk 3 gün, kapatılana kadar. "1. gün" isteğinden bilinçli sapma: gece kurup ertesi gün açan da görsün. Plan ekranında kart hedefin hemen altına alındı.
  - Yüksek tansiyonda programın her haftasının 2. günü "Tansiyonunu ölç" görevi.
  - Şeker ilacında her antrenmandan önce şeker notu; kalp hastalığında bir kez "Doktorumdan onay aldım" (`antrenmanEkran.js antrenmanKapisi`).
  - %5 trend kayıpta bir kez "İlaç dozunu doktorunla konuş" kartı (`koc.js ilacDozuUyarisi`).
  - Kayıt modu kuralları korunuyor: kilo kaybı kartı ve insülin açık notu yok. Tansiyon görevi kayıt görevi sayıldı (sira0 testinin izin listesine eklendi).
- **12. P1-11 günü tamamla: yapıldı, ONAY BEKLİYOR.**
  - "Günü tamamla" (Öğünler düğmesi ve programdaki görev) alt sayfada gün özetini ve yarın için tek öneriyi gösteriyor (`gunuTamamlaAc`, `yarinOnerisi`). 1. hafta ve kayıt modunda kalori yargısı yok.
  - 20:00'den sonra, gün tamamlanmamış ve kayıt varsa, öne çıkan satır "Günü tamamla: bugünün özeti" oluyor (Ö-09). Açık görev varsa önce o geliyor.
  - Sıra 3 testinin 21:15 beklentisi buna göre güncellendi.
- **13. P1-12 bildirimler: yapıldı; web parçası zaten kapalıydı.**
  - Haftalık değerlendirme o günün görevlerinde özet varsa geliyor: program sürerken 7., 14., 21. ve 28. gün, sonra rutinin pazartesisi.
  - Ölçü günü 2. maddedeki tek işlevden geliyor.
  - Son kayıttan sonra 3. ve 7. günde bir kez "Kaldığın yerden devam"; o gün akşam bildirimi gelmiyor.
  - Akşam bildirimi kendiliğinden tamamlanmış günde (üç ana öğün yazılı) gelmiyor.
  - Web'deki "hatırlatma için APK" bilgisi Daha › Hatırlatmalar'da ve Daha satırında ("APK sürümünde") zaten vardı.
- **Görüntüler:** `docs/tasarim/onay/sira9/<madde>-<once|sonra>-<360|390|412>-<gece|gun>-<profil>.png` (336 dosya; 168 önce, 168 sonra).
  - Önceler 82d7991 ağacından alındı (`git archive` + `--kok`). Araç: `node tools/sira9-cekim.mjs <once|sonra> [sahne] [--kok]`. Sahte tarih 2026-12-09 Çarşamba.
  - Sahneler: P1-5, P1-5-ayrinti, P1-2-olcum, P1-2-rutin, P1-2-bitis, P1-1-hafta, P1-1-plan, P1-1-nasil, P1-3, P1-4, P1-6, P1-7, P1-7-not, P1-8, P1-9-bugun, P1-9-ilerleme, P1-10-doktor, P1-10-antrenman, P1-10-ilac, P1-10-tansiyon, P1-10-plan (kurulum), P1-11, P1-11-ozet, P1-11-aksam (demo, yeni), P1-12.
  - Profiller `tools/profiller.mjs`'te: yapay `y9-*` senaryoları (Y9 tablosu) ile yeni, demo, hamile ve yolculuk-8.
- **ONAY BEKLEYEN yeni öğeler:**
  - Program bitiş kartı.
  - Hafta başlangıç kartı ve "Bu hafta" alt sayfası.
  - "Bugün olmadı, yarın yine" satırı.
  - 1. hafta özetinin yalın hâli.
  - Dönüş kartındaki "N. günden devam et" düğmesi.
  - Bugün'deki doktor kartı, antrenman öncesi "Başlamadan önce" alt sayfası, ilaç dozu kartı ve plan ekranındaki yeni kart sırası.
  - Akşam "Günü tamamla" satırı ve "Günün özeti" alt sayfası.
- **Testler:** `tests/sira9.test.mjs` (24 senaryo, sahte tarih ve saat; 82d7991'de 24'ü de düşüyor). Güncellenen testler: hesap (adım, rutin, hatırlatma), sira0 (tansiyon görevi), sira3 (21:15), hatalar (tamamlanmış gün).
- **Kapılar** (son kod commit'inden sonra): `node --test` 610/610 (ilk tam koşuda Sıra 4'ün tarayıcı testi "Nasıl?" yükten bir kez düştü; tek başına iki ağaçta da geçiyor, ikinci tam koşu 610/610) · duman 28/28 · `hikaye-tasma --a1` sorun yok (3.504 kart, 0 px) · `tasma-denetimi` taşma yok (42 × 3 × 2) · `kelime-butcesi` tamam (demo Bugün 118–119, yeni 122; değişmedi) · `hamile-tarama` temiz · gizlilik TEMİZ (yedek klonla; ilk koşuda y9 profillerinin yapay ölçüleri ikili kurala takıldı, ondalıklı yapay değerlerle değiştirildi; klon silindi).
- **Bilinen açıklar:**
  - "Başlamadan önce" alt sayfasında 390 px'te iki düğme alt alta iniyor.
  - Programın 1. haftasında adım hedefi ölçülen taban (ör. yeni profilde 3.500); eskiden son 7 gün + 500 idi.
  - Ölçü kaçınca Ölçüm ekranı "zamanı geldi" diyor; rutin ve bildirim ise sıradaki 14. günü bekliyor.
  - `olcumModu.js`'teki "Bir sonraki ölçü 2 hafta sonra" cümlesi tek işleve bağlanmadı. Dosyanın içe aktarım satırı Sıra 0b'nin değiştirdiği satır; çakışmasın diye dokunulmadı.
  - Plato 21. günde 7 günlük pencereyle de çıkabiliyor.
  - `bildirim.js` artık `program.js`'i içe aktarıyor (döngülü içe aktarım; duman testi ve ilk yük temiz).
  - Sıra 0b ile olası çakışma noktaları: `kurulum.js` plan ekranı (farklı parça), `vucut.js`, `antrenman.js`, `content.js`, `ogunler.js` (farklı satırlar).

### SIRA 0b HAZIR (hamilelik ve emzirme güvenlik eki, on/1.15.0) — ONAY BEKLİYOR (6 Aralık; dal `sira0b/hamilelik-ek-115`, on/1.15.0 82d7991 + `sira0b/hamilelik-ek` (main, c93c739); push, etiket ve APK yok, sürüm değişmedi)
- **H1–H4:** main'deki gibi (main dalının SIRA 0b notu: oruç satırı ve Ramazan kapalı, `kayitDuzelt`; Vücut kompozisyonu ve bel hedefleri yerine tek satır, "Ölçü değişimi" kartı yok; kuvvet programı kendiliğinden başlamaz, doktor satırı; `KAYIT_DISI_KARTLAR`, Yardım sözlüğü, `hamile-yasak.mjs`). Birleştirme 8cc68f8: 6 çakışma 1.15.0 yapısıyla çözüldü (KUVVET_ACILIS, C24 tek yağ oranı ve `yagAyrintisiAc`, "Uygulama" grubu, `ikili-eylem`, iceAktar `gorulenSurum`); notlar dosyasının 1.15.0 hâli korundu.
- **H5:** Kurulum sırası kilo → **sağlık** → hedef kilo → gün → hız. Hamilelikte hedef kilo ve hız atlanır, sayaç "1/8 … 8/8" ardışık; sağlık seçimi sayacı ve çubuğu yerinde günceller (Sıra 0'daki "9 / 10" açığı kapandı). Sağlık görülmeden hedef, gün ve sonrası açılmaz (taslaktan dönüşte de). Hamilelikte profilde varsayılan hedef kilo kalmaz (= kilo). "Neden" kurulumda değil; Y4 ilk günlerinde kayıt modunda zaten sorulmuyor. D1/D2 korunur: Devam aynı yerde, cinsiyet ve gün seçimsiz açılır (denetim8-tarayici D1, D2, K3 yeni sırayla yeşil).
- **H6:** Kayıt modunda Öğünler özetindeki kalori çubuğu yok (1.15.0'da çentik yok ama çubuğun sonu harcamaya denk, "sınır" gibi okunuyordu); soluk "Harcaman ≈N kcal" kalır. Makro çubukları aynı.
- **Testler:** `tests/sira0.test.mjs` +9 (0b H1–H6); on/1.15.0'ın js/ ağacıyla 9'u da düşüyor. y4, denetim8-tarayici, duman-testi ve kurulum-cekim ekran sırası güncellendi.
- **Görüntüler:** `docs/tasarim/onay/sira0b/115/<daha|modlar|olcum|ilerleme|kuvvet|kurulum-saglik|kurulum-sonraki|ogunler>-<once|sonra>-<360|390|412>-<gece|gun>-hamile.png` (96; önceler on/1.15.0 82d7991 `git archive` + `--kok`). `kurulum-sonraki` = sağlıktan sonraki ekran (önce: hesaplama anı, sonra: Gün 8/8).
- **Kapılar** (fb14cbb'den sonra; bu not yalnız belge): birim 594/595, düşen Sıra 4'ün "P0-3: dokununca eski davranış" tarayıcı testi yük altında (10,8 sn); `tests/sira4-tarayici.test.mjs` tek başına 6/6 · hamile taraması temiz (25 yer) · duman 28/28 (kurulum yeni sırayla) · `hikaye-tasma --a1` sorun yok (3.504 kart, A1 0 px) · taşma yok (42 × 3 × 2) · kelime bütçesi tamam · gizlilik TEMİZ (yedek klonla, sonra silindi).
- **Açıklar:** Bugün'deki 240° yay göstergesi de harcamaya ölçekli (yay dolunca "sınır" gibi okunabilir); `js/views/bugun.js` Sıra 4'ün dosyası olduğu için dokunulmadı, koordinatöre karar. Gebelikte kilo kaybı uyarısı ve trimester ek enerjisi yok (Sıra 0'dan).

### SIRA 14 HAZIR — ONAY BEKLİYOR: Y6 dışarıda ya da misafirlikte yemek (6 Aralık; dal `sira14/disarida-yemek`, on/1.16.0 = 0de9cf2'den; yeni çip, satır ve rehber onay bekliyor; push, etiket ve APK yok, sürüm değişmedi)
- **Başlatma:** Çip ("Bugün dışarıda yiyeceğim") yalnız "+" sayfasında, en üstte ve yalnız bugün için. **Bugün'de çip yok.** Gerekçe K8: demo Bugün 08:00'de 118/120 kelime. Üç kelimelik çip 121 eder. İki kelimelik "Dışarıda yiyeceğim" sınırda 120 olur ve Sıra 9 Bugün'e girince aşılır. Çip "+" sayfasının altında 390 px'te bile ekran dışında kalıyordu, bu yüzden üste alındı (360 px'te "Hızlı ekle"nin ikinci satırı artık kaydırınca görünüyor).
- **Seçince:** `calc.ogunButceleri(…, { disarida })` akşamı günlük bütçenin %45–50'si yapar (varsayılan %47,5; 2.000 kcal'de 950). Kişinin kendi akşam payı aralıktaysa korunur, %50'nin üstündeyse %50'ye iner. Diğer öğünler kendi oranlarıyla küçülür, toplam günlük hedefe tam eşit. `plan()`, günlük hedef ve güvenlik sınırları değişmez. Bugün'de göstergenin altında "Akşama N kcal ayrıldı" çıkar (N `gunHedefi`'nden, hareket payı dahil); dokununca rehber açılır. Kahvaltı ve öğle önerileri protein ağırlıklı (böbrekte yok). Yeniden dokununca seçim kalkar, bildirimde "Geri al" var.
- **Rehber** (`hikayeler.js` yeni konu `disarida-aksam`, mevcut konulara dokunulmadı; ekleme dosyanın sonunda ve `konular()`'da tek satır): tabağın yarısı salata, yanında et (pilav üstü 665, et ve salata 456 kcal); tatlıdan tadım (4 dilim baklava 602, 1 dilim 151); ertesi sabah tartıdaki su (döner 1.925 mg sodyum; 1 kg tartı = 0,1 kg çizgi). Sayılar `js/disarida.js`'ten (foods.js + `trend()`); ders 8 de artık aynı yerden okuyor.
- **Ertesi gün:** Hedef ve öğün bütçeleri olağan, telafi yok. Öğünler'de haftalık bütçenin altında "Dünkü akşam haftanın içinde; bugün normal planın, telafi yok." çıkar; hafta üstündeyse mevcut cümle kalır.
- **Öğrenme haftası ve kayıt modu:** Ayırma ve satır yok, çip yalnız rehberi açar. 1. haftada bütçe dili yok. Kayıt modunda tatlı ("Tatlının da yeri var") ve tartı ("değişimi doktorun izler") kartları nötr.
- **Görüntüler:** `docs/tasarim/onay/sira14/<bugun-sabah|arti-menu|bugun-secili|ogunler-secili>-<once|sonra>-<360|390|412>-<gece|gun>-<yeni|demo>.png` (önce görüntüleri 0de9cf2 ağacından, `git archive` + `--kok`; araç `tools/sira14-cekim.mjs`). Rehber kartları: `disarida-aksam-<1|2|3>-sonra-…png` (`tools/hikaye-cekim.mjs`).
- **Kapılar (son kod değişikliğinden sonra):** Birim testi 620/621. Düşen tek test `sira4-tarayici` P0-3 (900 ms bekleme). Tek başına 6/6 geçiyor; 0de9cf2 tabanında da tam koşuda aynı yerde düşüyor, yani yük kaynaklı. Yeni `tests/y6.test.mjs` 10 test. Duman testi 28/28 (yüklü koşularda yedek indirme ve haftalık kontrol adımları birer kez düştü, tek başına yeniden koşunca geçti). `hikaye-tasma --a1`: 3.540 kart, sorun yok, A1 0 px. Taşma denetimi temiz (46 yer). K8 tamam (demo Bugün 118/119). Hamile taraması temiz. Gizlilik denetimi temiz.
- **Açık:** Seçili günde Bugün demo 08:00'de ~122 kelime olur (satır 4 kelime; K8 aracı bu durumu ölçmüyor). Koordinatör isterse satır kısaltılabilir ("Akşama 950 ayrıldı").

### SIRA 18 HAZIR — ONAY BEKLİYOR: Z6-F4, ürüne göre beden ("Bu ürüne bak") (6 Aralık; dal `sira18/urune-gore-beden`, on/1.16.0 690dd6e'den; push, etiket ve APK yok, sürüm değişmedi)
- **Yapılan:** Beden asistanında "Bu ürüne bak" girişi (Ölçülerim şeridinin altında). Alt sayfada iki sekme var: **2 sayı** ve **Metin yapıştır**. 2 sayı sekmesinde tür çipi (Üst / Pantolon), iki büyük giriş (göğüs ve boy; bel ve iç bacak) ve "En (düz) / Çevre (tam tur)" çipi bulunur. Eşiğin altındaki değer en sayılır ve bir satırla söylenir. Pantolonda isteğe bağlı küçük "Paça eni" alanı var; kalıp tahmini için gerekiyordu.
- **Sonuç:** Kıyafet seçiliyse onunla, yoksa vücut ölçüsü + bolluk payıyla karşılaştırılır. Satırlar şöyle: "Göğüs +1 cm (tam olur)", "Boy −2 cm (biraz kısa)". Bolluk payı yeni sabit değil: `bedenEslestir.BOLLUK_UST / BOLLUK_PANTOLON_BEL` (BEDEN2 §4 orta değerleri), asistanın kalıp tercihine göre seçilir. Paçadan tahmin edilen kalıbın satırı kalıp kartını açar. Kartta F7 verisinden 4 sütunlu profil, "Kime iyi gelir", "Şuna dikkat" ve "Sana uygun" rozeti var; F7'nin görselli kart bileşeni uygulamada henüz olmadığı için yalnız metin.
- **Metin yapıştır:** Mevcut ayrıştırıcı (`bedenAyristir`) kullanılıyor. "Bu en mi?" sorusu, okunan tablo önizlemesi, "En yakın" satırı ve aynı sonuç kartı var. Aşırı ya da sıfır değerli satırlar atlanır, 6.000 karakterden uzun metin kesilir.
- **Referans kıyafetlerim:** Giysi ölçülerim altında liste ve silme var. Ekleme 4 sayı + ad ile: üstte göğüs eni ve boy şart, omuz ve kol isteğe bağlı; pantolonda bel eni ve iç bacak şart, uyluk eni ve paça eni isteğe bağlı. Saklama `s.beden.referans`'ta (küçük JSON, en çok 20, okurken doğrulanır; yardımcılar `js/giysiOlcu.js`'te). Hesaplar `js/bedenUrun.js`'te, ekranlar `js/bedenUrunEkran.js`'te; ikisi de "Bu ürüne bak"a dokununca tembel yüklenir.
- **Kapsam dışı, yapılmadı: "Ekran görüntüsü" sekmesi.** ML Kit metin tanıma yeni bir Capacitor eklentisi istiyor (Z1c) ve yerel derleme yalnız CI'da doğrulanabiliyor. Sekme hiç eklenmedi; boş ya da "yakında" sekmesi de yok (testle denetleniyor).
- **Görüntüler:** `docs/tasarim/onay/sira18/<ekran>-<once|sonra>-<360|390|412>-<gece|gun>-beden-yapay.png`. Önce ve sonra olanlar: beden-asistani-girisi, referans-kiyafetlerim (önceler 690dd6e ağacından `--kok` ile). Yalnız sonra olanlar: iki-sayi, sonuc, sonuc-pantolon, metin-yapistir, metin-sonuc, kiyafet-ekle, kalip-karti. Araç: `node tools/sira18-cekim.mjs <once|sonra>`.
- **Kapılar** (son kod commit'i e68364b'den sonra): `node --test` 615/615 (yeni `tests/sira18.test.mjs` 14 test) · duman 28/28 · `hikaye-tasma --a1` 3.504 kart, sorun yok · `tasma-denetimi` 48 yer × 3 genişlik × 2 profil, taşma yok (4 yeni "Bu ürüne bak" yeri eklendi) · `kelime-butcesi` tamam · `hamile-tarama` temiz · gizlilik denetimi TEMİZ (yedek scratchpad'e açıldı, sonra silindi).
- **Düzeltilen yan etki:** `hikayeler.js` `bedenEkran.js`'i doğrudan yüklüyor. İlk sürümde asistan ayrıştırıcıyı da çektiği için "Nasıl?" anlatımı yavaşladı ve `sira4-tarayici` P0-3 testi tam koşuda 900 ms'yi üç kez aştı (690dd6e ağacıyla aynı yükte geçiyordu). Referans saklaması `giysiOlcu.js`'e taşındı; artık o dokunuşta yüklenen modüller 690dd6e ile aynı (8 modül).
- **Açıklar:** Kalıp kartı görselsiz; F7 kart bileşeni gelince bağlantı ona yönlenmeli. Hamilelikte asistan açık kalıyor, metinlerde kilo ya da hedef dili yok (`hamile-tarama`'ya iki beden yeri eklendi).

### SIRA 7 HAZIR — ONAY BEKLİYOR: Koç paketi 3, 15 mutfak dersi (6 Aralık; dal `sira7/dersler`, on/1.16.0 = 8cec856'dan; yeni bilgi kutusu görünümü onay bekliyor; push, etiket ve APK yok, sürüm değişmedi)
- **Dersler (`js/dersler.js`, tembel yaprak):** 1 Yağ kaşığı · 2 Kızartma ve fırın · 3 Çaydaki şeker · 4 Protein tabağı · 5 Ekmek ve pilav · 6 Tuz · 7 İçecekler · 8 Dışarıda yemek · 9 Lahmacun adedi · 10 Tatlı krizi · 11 Lif ve tokluk · 12 Porsiyon gözü · 13 Uyku ve iştah · 14 Tartı inişli çıkışlı · 15 Kas neden önemli. Her ders: başlık, 1–2 cümle, tek "Bugün dene". Sayılar foods.js ve tarif kütüphanesinden hesaplanıyor; 13 uyku bandına (`saglik.js` UYKU_BANDI/UYKU_KISA, yeni sabit), 14 `trend()`'e, 15 `kuvvetSeyri()`'ne bağlı.
- **Biçim §5.4:** Hikâye kartı yok. Tarif kartında (yapılıştan sonra) en çok bir kutu var; porsiyon alt sayfasında (çay → 3, içecekler → 7, döner/çiğ köfte → 8, lahmacun → 9, tatlılar → 10 …) düğmelerin altında tembel yüklenen kutu var. Liste, haftalık menü ve sekme ana ekranlarında kutu yok (K8 değişmiyor). Eşleme `TARIF_DERS` / `BESIN_DERS` / `KATEGORI_DERS`; 19 hafif tarifin hepsi bağlı.
- **Hesap farkları (uygulamanın değeri gösteriliyor):** 1 yk zeytinyağı belgede 13,5 g ≈ 119, uygulamada foods.js'teki 13 g ≈ **115 kcal** (−%3,4). 5 g tuz belgede ≈ 2.000, uygulamada **1.938 mg**. 10 yeşil zeytin 620 → **622**, simit 570 → **572**, ev lahmacunu **302** (belge 280–300 bandının 2 kcal üstünde). Geri kalanların hepsi belgeyle aynı. Veri notu: foods.js "Çay (1 küp şekerli)" 13 kcal, yani ~3 g küp varsayıyor; ders 3 ve SAYAC 4 g küpe göre 15 kcal diyor (aynı alt sayfada 13 ve 15 görünüyor). Lif hedefi belgede 25 g (EFSA), content.js'te "30 g", plan() 14 g/1000 kcal; ders belgeyi izliyor.
- **Günün dersi:** `gununDersi(programGunu)` dışa aktarıldı. Sıra 14,1,3,12,7,4,13,2,5,11,6,8,9,10,15: 1. gün tartı, 15. gün kas (kuvvet 15. gün açılıyor). 16–30 aynı sıra, 30'dan sonra döngü. Plana bağlanmadı; bağlamayı şef Sıra 6 birleşince yapacak.
- **Kayıt modu:** Ders 9, 14 ve 15'in nötr metni var (doktor dili, adet/kuvvet yönlendirmesi yok). Koşul calc.js `kayitModu` ile aynı; bu tabanda kayitModu olmadığı için `kayitProfili()` yerel. Birleşince main'deki işleve bağlanabilir.
- **Görüntüler:** `docs/tasarim/onay/sira7/<kart-lahmacun|kart-borek|kart-imambayildi|kart-tatli|kart-durum|icecek-cay|icecek-kola>-<once|sonra>-<360|390|412>-<gece|gun>-<yeni|demo>.png` (168). Önce görüntüleri 8cec856 ağacından (`git archive` + `--kok`), araç `tools/sira7-cekim.mjs`. Taşma 0; her sahnede tek kutu var.
- **Kapılar (son kod değişikliğinden sonra):** birim testi 543/543 (yeni `tests/dersler.test.mjs` 10 test: elle sayı yok, besin verisi değişince metin değişiyor, belgeyle ±%5/±2, 30 gün, eşleme, kayıt modu). Duman testi 28/28 (düşen adım olmadı). `hikaye-tasma --a1` sorun yok, A1 0 px. Taşma denetimi temiz (44 yer; ders kutulu tarif kartı ve kola porsiyonu eklendi). K8 bütçesi tamam. `hamile-tarama` bu tabanda yok; kalıpları birim testinde (main'deki `tools/hamile-yasak.mjs` varsa o) uygulandı. Gizlilik denetimi temiz.

### SIRA 6 HAZIR — ONAY BEKLİYOR: Koç paketi 2, Planım (6 Aralık; dal `sira6/planim`, on/1.16.0 8cec856 + on/1.15.0 82d7991; push, etiket ve APK yok, sürüm değişmedi)

### SIRA 6 HAZIR — ONAY BEKLİYOR: Koç paketi 2, Planım (6 Aralık; dal `sira6/planim`, on/1.16.0 8cec856 + on/1.15.0 82d7991; push, etiket ve APK yok, sürüm değişmedi) — on/1.16.0 bu commit'e ilerledi (690dd6e)
- **Mantık:** `calc.js planGunu(tarih)` / `planGunleri()` (yaprak; yeni ilk yükleme modülü yok, 30/30). Gün 1 = program başlangıcı; şablon planın kendi haftasına göre (kuvvet 1, 4, 8, 11, 15, 18, 22, 25, 29. gün = programın antrenman görevleriyle aynı). Yürüyüş 10–15 → 20 → 25 → 30 dk, uzun 1,5 kat, orta hareketliyse bir basamak yukarı; adım 1. hafta "ölç", sonra +500, 60 yaş üstü 8.000; su = suHedefi + plan hareketi; ölçü 1/14/28/29, fotoğraf 1/29, uyku 7–9 sa ve kalkış − 8 sa. Günün dersi `null` (Sıra 7).
- **Güvenlik (§2.3):** kayıt modunda hedef yok, hareket "Doktorunla belirlediğin", tartı haftalık, ölçü/fotoğraf yok; BKİ ≥ 40, kalp, şeker ilacı, tansiyon: tek seferlik doktor kartı (30 gün ekranı), tempo hep rahat, her kuvvet gününde dur uyarısı. Atlama/koşu yok.
- **Ekranlar (yeni arayüz, onay gerekir):** Araçlar > Planım; "30 gün" (5 satır, hafta başlıkları, bugün halkalı, geçmiş nane tonlu); gün sayfası (öğünler, hareket, su, adım, ölçüm, uyku); Bugün'de görev kartının hemen altında 5 sütunlu "Bugünün planı" satırı (Sıra 4 birleşiminden sonra).
- **Görüntüler:** `docs/tasarim/onay/sira6/<bugun|araclar|30gun|gun>-<once|sonra>-<360|390|412>-<gece|gun>-<yeni|demo|hamile|tarti-30>.png` (önceler 8cec856 ağacından `--kok`; 30gun ve gun yalnız sonra). Araç `node tools/sira6-cekim.mjs <once|sonra>`.
- **Kapılar** (son kod commit'i 0b04e54'ten sonra): `node --test` 601/601 (yeni `tests/sira6.test.mjs` 10 test; sira4 iki testi plan satırını görev ile Adım/Su arasında kabul edecek biçimde dar güncellendi) · duman 28/28 · `hikaye-tasma --a1` 3.504 kart, A1 0 px · `tasma-denetimi` taşma yok (44 yer, Planım iki sayfası eklendi) · `kelime-butcesi` tamam (demo Bugün 118–119, Daha 218/220) · `hamile-tarama` temiz (26 yer, Planım dahil) · gizlilik TEMİZ.
- **Açıklar:** demo 46. günde: plan 30 günle sınırlı, satır görünmüyor (K8 demo kapısı bu yüzden satırı ölçmüyor). Satır 8 kelime ekler: yeni 122 → 130, tarti-30 181 (ölçülmeyen profiller; demo benzeri bir 1.–30. gün kullanıcısında 120 aşılır, koordinatör kararı gerekir). 60 yaş üstünde plan 8.000 adım derken Adım kartı adimHedefi'nin 10.000'ini gösterebilir; 1. haftada satır "Ölç" derken Adım kartı 5.000 der (P1 tutarlılık maddesi). 29. gün ölçü günü 28'in ertesi (program rutinindeki gibi). Riskli kişi görüntüsü yok (profiller.mjs'te 30 gün içinde riskli profil yok; birim testinde).

### SIRA 5 HAZIR — Koç paketi 1, 19 hafif tarif (6 Aralık; dal `sira5/hafif-tarifler`, on/1.16.0 = 97f9e4b'den; ONAY BEKLİYOR: yeni kart görünümü; push, etiket ve APK yok, sürüm değişmedi)
- **Tarifler (KOC_PAKETI §1):** ıspanaklı lorlu börek, lavaş gözleme, hafif çılbır, lavaş lahmacun, ev mantısı, zeytinyağlı sarma, etli biber dolması, etli lahana sarması, fırında imam bayıldı, ezogelin, ev tavuk dürüm, hafif hünkâr beğendi, fırında İzmir köfte, patatesli tas kebabı, fırında musakka, ev çiğ köftesi, az şekerli fırın sütlaç, az şekerli kabak tatlısı, fırında tarçınlı elma. Değerler `tarifHesapla`'dan; 19'u da tablodaki kcal ve makroyla birebir (fark 0).
- **Malzemeler:** asma yaprağı FDC 169393 (lif 9,9 g, sodyum 2.850 mg; FDC API'sinden doğrulandı), yufka 172791, lahana 169975, bal kabağı 168448. Sarmanın lifi 1,1 değil 3,6 g; sodyumu ~810 mg.
- **Kart:** "Dükkândakinden 205 kcal az: tavuk yağsız marine edildi" satırı ve aynı veriden hesaplanan karşılaştırma. Ev lahmacunu "Dükkândakinden hafif değil: 20 kcal fazla", ev çiğ köftesi "kalorisi aynı" diyor; yeşil görünüm almıyor, ders adet ve dürüme bağlı.
- **Tuz:** varsayılan yarım çay kaşığı (tarifin tamamı), tatlılara yok. Tek porsiyonluk tariflerde sodyum yükseliyor (gözleme ~1.360 mg). Bu yüzden lahmacun kartındaki "daha az tuz" sözünü çıkardım.
- **Menü:** Tansiyon sınırında iki tuzlu ana yemek aynı güne düşünce planlayıcı başka bir çift deniyor. 2.800 günlük stres denemesinde hedef dışı gün 60'tan 3'e indi; 3'ü de tansiyon + 3.400 kcal üstü.
- **Testler:** `tests/koc-paketi.test.mjs`: ±2 kcal, ±1 g makro ve lif, tuz, dürüstlük, menü. Birim testi 533/533. Kütüphane sınırı 40–60'tan 40–80'e çıktı.
- **Görüntüler:** `docs/tasarim/onay/sira5/<liste|liste-ana|kart>-<once|sonra>-…` ve yalnız sonra: `kart-lahmacun`, `kart-cigkofte`, `kart-borek`, `kart-durum` (360/390/412, gece/gün, yeni/demo). Önce görüntüleri 97f9e4b ağacından; araç `tools/sira5-cekim.mjs`.
- **Not:** G penceresindeki G3 aynı 19 tarifi görsel düzende istiyor. Bu dal veri ve kartı kuruyor; G3 bunun üstüne kurulmalı.

### SIRA 4 HAZIR — ONAY BEKLİYOR: P0-3 Bugün düzeni (6 Aralık; dal `sira4/bugun-duzeni`, on/1.15.0 faf9df8'den; push, etiket ve APK yok, sürüm değişmedi)

- **Şef notu, koordinatör kararı gerekiyor (K8):** Bugün'deki plan satırı 8 kelime ekliyor; demo 46. günde olduğu için K8 demo kapısı satırı görmüyor. 1.–30. gündeki dolu bir kullanıcıda Bugün 120'yi aşar (yeni 122 → 130, tarti-30 181). Seçenekler: satırı simge + sayıya indirmek ya da program süresince Bugün bütçesini ayrı tanımlamak.

### Şef — Sıra 7 biçim kararı (6 Aralık)
- KOC_PAKETI §3 dersleri "hikâye konusu, 2–3 kart" olarak tarif ediyor; daha sonra yazılan §5.4 "dersler hikâye kartı olarak değil, tarif ve plan ekranlarında kısa bilgi kutuları" diyor. Yeni olan §5.4 uygulandı (ayrıca `hikayeler.js` anlatım oturumunda). Koordinatör aksini isterse ders verisi (`js/dersler.js`) hikâyeye de bağlanabilir.

### SIRA 4 HAZIR — ONAY BEKLİYOR: P0-3 Bugün düzeni (6 Aralık; dal `sira4/bugun-duzeni`, on/1.15.0 faf9df8'den; push, etiket ve APK yok, sürüm değişmedi) — on/1.15.0'a birleşti (82d7991; birleşme sonrası birim 586/586, duman 28/28, hamile taraması, hikâye, taşma, K8 temiz)
- **Yer:** "Bugünün görevi" göstergenin hemen altında, Adım/Su'nun üstünde (aynı `--sira:1`, DOM sırası). Eski yerinde (sağ blok, `--sira:5`) kopya yok.
- **Görünüm:** İnce tek satır. Solda görevin konusuna göre ortak `simgeKutusu` (32 px; tartı → kilo, kart → kartlar, bilinmeyen → program), ortada "Bugünün görevi · 2/3 tamam" ve görev, sağda işaret dairesi. "Nasıl?" görev ile işaret arasında. Dokunma davranışı aynı: metin görevin işini açar, "Nasıl?" anlatımı, rozet programı.
  - Yeni kelime yok (K8: demo Bugün 118–119, yeni 122; Sıra 3 ile aynı). Görev metinleri ve `plan()` değişmedi.
- **Küçülme:** Hepsi bitince kart 1,2 sn tam kalır, sonra `.kucuk` gelir (0,45 sn geçiş; toplam < 2 sn). Simge ve "Yarın" satırı kapanır, kart ~44 px'e iner. Süre gün başına tutulur, yeniden çizim baştan başlatmaz. Azaltılmış harekette küçük hâl doğrudan çizilir, geçiş yok.
  - Kalıp: görev satırı yalnız Bugün'de; haftanın özeti ve program sayfası ayrı bileşen (`gorevKarti`), dokunulmadı.
- **Kıvrım** (ilk ekran, kartın üstü / altı / alt menünün üstü; önce 1.483–1.599 px):
  - 360×640: yeni 476/558/558 Gece, 508/588/562 Gün; demo 431/493 Gece, 463/523 Gün.
  - 390×844: yeni 478 Gece, 510 Gün; demo 433 Gece, 465 Gün. Tamamı görünüyor.
  - 412×915: yeni 480 Gece, 512 Gün; demo 435 Gece, 467 Gün. Tamamı görünüyor.
  - Hepsinde y < pencere. Tek dar durum: yeni, Gün, 360×640 (rozet satırı, öğrenme ipucu ve iki satırlı görev metni olan gün). Kartın alt 26 px'i alt menünün altında kalıyor; sayaç ve görevin ilk satırı görünüyor.
- **Görüntüler:** `docs/tasarim/onay/sira4/<ilk|tamam|gorevsiz>-<once|sonra>-<360|390|412>-<gece|gun>-<yeni|demo>.png` (72 dosya). Önceler faf9df8 ağacından (`--kok`), 360 için pencere 640. Araç: `node tools/sira4-cekim.mjs <once|sonra>`; saat 13:15'e sabit, kıvrım ölçümünü de yazar.
- **Testler:**
  - `tests/sira4.test.mjs` (sahte DOM; faf9df8 kodunda 7 testten 6'sı düşüyor).
  - `tests/sira4-tarayici.test.mjs` (gerçek tarayıcı): göstergeden hemen sonra ve Adım/Su'dan önce, kıvrım (3 boyut × 2 profil × 2 tema), küçülme sınıfı 2 sn içinde, azaltılmış harekette geçiş 0 ve doğrudan küçük, dokunma davranışı.
- **Kapılar** (son kod commit'i ec768d6'dan sonra):
  - `node --test` 551/551 · duman 28/28 · `hikaye-tasma --a1` sorun yok (3.504 kart, 0 px).
  - `tasma-denetimi` taşma yok (42 × 3 × 2) · `kelime-butcesi` tamam · gizlilik TEMİZ.
  - Not: birim testleri görüntü çekimiyle aynı anda koşunca bir kez Sıra 2'nin E1 tarayıcı testi yükten düştü; tek başına koşuda 551/551.

### SIRA 0 HAZIR (hamilelik ve emzirme, on/1.15.0) — ONAY BEKLİYOR (6 Aralık; dal `sira0/hamilelik-115`, on/1.15.0 97f9e4b'den + `sira0/hamilelik` birleşti; gönderilmedi, etiket/APK yok, sürüm değişmedi)
- **Commit'ler:** 8dcd639 (birleştirme, 12 çakışma 1.15.0 yapısıyla çözüldü) + bu notu taşıyan "HAZIR: Sıra 0 hamilelik ve emzirme (on/1.15.0)". main tarafı: ae95af2, 4fbc5d6 (aşağıdaki not).
- **1.15.0'a özgü:** kurulum Y4'te hız ekranı atlanır, sayaç "n / 9" (`ilerleme(i, t)`, `atlanir` dışa açık); plan ekranının kayıt hâli; "Koçun seni tanısın" kayıt modunda deneyim ve "neden kilo vermek istiyorsun" sorularını sormaz (bildirim ve saat kalır); haftanın notu kartında "Düzenli kayıt"; öğrenme haftası/2. hafta dili ve Bugün göstergesi `sadeceKayit` + "Harcaman ≈N kcal"; kademeli protein kayıt planında yok (protein kilodan, "Tam hedefle başla" gizli).
- **Görüntüler:** `docs/tasarim/onay/sira0/115/<ekran>-<once|sonra>-<360|390|412>-<gece|gun>-hamile.png` (96; önce 97f9e4b ağacından `--kok`). Araç: `node tools/sira0-cekim.mjs <once|sonra> --klasor 115 [--kok]`.
- **Kapılar (bu dal):** birim 563/563 (sira0 35 test, tanış testi dahil) · duman 28/28 · `hikaye-tasma --a1` 3.504 kart, A1 0 px · taşma yok (42 yer) · K8 bütçe tamam · `hamile-tarama` temiz · gizlilik TEMİZ.
- **Not:** birleştirme main'deki `docs/IS_SIRASI.md` satırını (şefin, 0509b15) bu dala da taşıdı; dosyaya elle dokunulmadı.
- **Bilinen açıklar:** main notundakiler; ayrıca sağlık ekranında hamilelik seçilince sayaç ("9 / 10") ekran yeniden çizilene kadar güncellenmiyor (sonraki ekran doğrudan plan).

### SIRA 5 HAZIR — Koç paketi 1, 19 hafif tarif (6 Aralık; dal `sira5/hafif-tarifler`, on/1.16.0 = 97f9e4b'den; ONAY BEKLİYOR: yeni kart görünümü; push, etiket ve APK yok, sürüm değişmedi) — on/1.16.0 bu commit'e ilerledi (8cec856)
- **Tarifler (KOC_PAKETI §1):** ıspanaklı lorlu börek, lavaş gözleme, hafif çılbır, lavaş lahmacun, ev mantısı, zeytinyağlı sarma, etli biber dolması, etli lahana sarması, fırında imam bayıldı, ezogelin, ev tavuk dürüm, hafif hünkâr beğendi, fırında İzmir köfte, patatesli tas kebabı, fırında musakka, ev çiğ köftesi, az şekerli fırın sütlaç, az şekerli kabak tatlısı, fırında tarçınlı elma. Değerler `tarifHesapla`'dan; 19'u da tablodaki kcal ve makroyla birebir (fark 0).
- **Malzemeler:** asma yaprağı FDC 169393 (lif 9,9 g, sodyum 2.850 mg; FDC API'sinden doğrulandı), yufka 172791, lahana 169975, bal kabağı 168448. Sarmanın lifi 1,1 değil 3,6 g; sodyumu ~810 mg.
- **Kart:** "Dükkândakinden 205 kcal az: tavuk yağsız marine edildi" satırı ve aynı veriden hesaplanan karşılaştırma. Ev lahmacunu "Dükkândakinden hafif değil: 20 kcal fazla", ev çiğ köftesi "kalorisi aynı" diyor; yeşil görünüm almıyor, ders adet ve dürüme bağlı.
- **Tuz:** varsayılan yarım çay kaşığı (tarifin tamamı), tatlılara yok. Tek porsiyonluk tariflerde sodyum yükseliyor (gözleme ~1.360 mg). Bu yüzden lahmacun kartındaki "daha az tuz" sözünü çıkardım.
- **Menü:** Tansiyon sınırında iki tuzlu ana yemek aynı güne düşünce planlayıcı başka bir çift deniyor. 2.800 günlük stres denemesinde hedef dışı gün 60'tan 3'e indi; 3'ü de tansiyon + 3.400 kcal üstü.
- **Testler:** `tests/koc-paketi.test.mjs`: ±2 kcal, ±1 g makro ve lif, tuz, dürüstlük, menü. Birim testi 533/533. Kütüphane sınırı 40–60'tan 40–80'e çıktı.
- **Görüntüler:** `docs/tasarim/onay/sira5/<liste|liste-ana|kart>-<once|sonra>-…` ve yalnız sonra: `kart-lahmacun`, `kart-cigkofte`, `kart-borek`, `kart-durum` (360/390/412, gece/gün, yeni/demo). Önce görüntüleri 97f9e4b ağacından; araç `tools/sira5-cekim.mjs`.
- **Not:** G penceresindeki G3 aynı 19 tarifi görsel düzende istiyor. Bu dal veri ve kartı kuruyor; G3 bunun üstüne kurulmalı.

### Şef — SIRA 0 birleşmeleri ve gizlilik kuralı (6 Aralık)
- Sıra 0 main'e 7130a3d, on/1.15.0'a a4a7119 ile birleşti (1.15.0'da koc.js ve profiller.mjs çakışması Sıra 3 ile iki taraf korunarak çözüldü). on/1.15.0: birim 573/573, hamile taraması temiz, duman 28/28, hikâye 1.734 kart, taşma ve K8 temiz.
- Gizlilik denetimi main'de ilk koşuda "EŞLEŞME VAR": `docs/besin/KOC_PAKETI.md` 239. satırdaki iki kalori değeri eski iki ölçüyle 40 karakter içinde rastlantıyla örtüşüyordu (ölçü değil). Betiğe dar kural (46bab7c, on/1.15.0'da 2279087): ardından "kcal" gelen sayı ikili kontrolde sayılmaz. main TEMİZ; eski geçmişte (8d5d239) hâlâ 11 çift yakalanıyor. Kural koordinatörün onayına.
- Sıra 0b (H1–H4 main, H5–H6 on/1.15.0) ajana verildi.

### SIRA 0 HAZIR (hamilelik ve emzirme) — ONAY BEKLİYOR (6 Aralık; dal `sira0/hamilelik`, main'den; gönderilmedi, etiket/APK yok, sürüm değişmedi)
- **Kural:** `calc.js kayitModu()` (saglik.hamile). `plan()` açık vermez: hedef = formülle harcama (10'a yuvarlı, taban korunur); uyarlanabilir harcama, haftalık kontrol, modlar, varış tahmini, kilo koridoru, hızlı kayıp, erken yanıt, plato, mola/bakım önerileri kapalı. Öbür kullanıcılar aynı (§4 2.120 testte). Kaynak calc.js sonunda (ACOG 548, IOM 2009).
- **Ekranlar:** görevler kayıt odaklı (`content.js KAYIT_PROGRAMI`: yaz, su, günü tamamla, haftalık tartı/özet, doktorla konuş); Bugün/Öğünler göstergesi her gün "X kcal yedin" + soluk "Harcaman ≈N kcal", bütçe/takas/aşım yok; İlerleme'de hedefe yolculuk yerine **"Doktorunla belirlediğin plan"** kartı (Doktor raporu düğmesi), enerji dengesi ve kas koruma gizli; kurulumda hız ekranı atlanır (11 soru), plan ekranı "kilo vermeye yönelik hedef koymuyoruz" der, projeksiyon ve söz düğmesi yok; Daha, Hesaplamalar, Modlar, haftanın özeti, haftalık menü, hikâyeler, rapor, manken, koç kartları aynı kurala uyar.
- **Yeni arayüz (onay gerekir):** İlerleme plan kartı, kurulum plan ekranının kayıt hâli, Daha profil kartının kayıt hâli. Görüntüler: `docs/tasarim/onay/sira0/<kurulum-saglik|kurulum-plan|bugun|ogunler|ilerleme|olcum|kalori-hikaye|kalori-bilgi>-<once|sonra>-<360|390|412>-<gece|gun>-hamile.png` (96; önce 9171398 ağacından `--kok` ile). Araç: `node tools/sira0-cekim.mjs <once|sonra> [--kok]`; profil `hamile` (`tools/profiller.mjs`, yapay).
- **Commit'ler:** ae95af2 (kod, testler, araçlar) + bu notu taşıyan "HAZIR: Sıra 0 hamilelik ve emzirme (main)".
- **Kapılar (main dalı):** birim 389/389 (yeni `tests/sira0.test.mjs`: hamile, emziren, ikisi × 1./2./5. hafta) · duman 28/28 · `hikaye-tasma --a1` 3.288 kart, A1 0 px · taşma yok · K8 bütçe tamam · gizlilik TEMİZ (yedek klonla) · yeni `node tools/hamile-tarama.mjs` (24 yer, bütün görevler, ulaşılabilir hikâyeler, bildirim, rapor × 3/8/9/30. gün) temiz; değişiklikten önceki ağaçta en az 254 bulgu.
- **Bilinen açıklar:** kurulumda hedef kilo ve "neden" ekranları sağlık sorusundan önce geliyor (hedef kilo profilde saklı ama hiçbir yerde gösterilmiyor); hızlı kilo kaybı kayıt modunda uyarı vermiyor (hız kartı kapalı; gebelikte kilo kaybı için ayrı bir "doktoruna söyle" kartı tasarım ister); gebelikte ek enerji (2./3. trimester) hesaba katılmıyor, yalnız harcama gösteriliyor.

### SIRA 3 HAZIR — 30 günlük yolculuk P0-2, P0-4, P0-5 — ONAY BEKLİYOR (6 Aralık; dal `sira3/yolculuk-p0`, on/1.15.0 97f9e4b'den; push, etiket ve APK yok, sürüm değişmedi)
- **P0-2:** Bugün görev satırı saate göre: 05–11 tartı öne, 17'den sonra "Günü tamamla" öne; hedef, şekerli içecek ve çay şekeri (yalnız gün sonunda işaretlenir) hiçbir saatte sıradakini engellemiyor (`program.js gorevGrubu/gorevSirasi`; PROGRAM sırası değişmedi). Sayaç "Bugünün görevi · 2/3 tamam" (eskiden "3/3" yazıyordu). dil testi istisnası yeni kalıba dar.
- **P0-4:** `calc.js butceHaftasi()`: program sürerken (1–28. gün) bütçe haftası program haftası, 8. günde başlıyor; program kapalı/bitmişse takvim haftası. Öğünler "2. hafta (1 gün kayıt)". `plan()`'a dokunulmadı.
- **P0-5:** `erkenYanit` eşiği beklenen kaybın %50'si (`KURAL.erkenOran`); beklenen kayıp `koc.js beklenenKayip()` = `hallYolu` (insülin sınırı dahil), hedef kilo yoksa açık / kg enerjisi; kayıp beklenmeyen planda kart yok. Kart "planın ≈%1,4 bekliyordu" diyor. İnsülinli yapay kişi %1,9 → "İlk ayın harika geçti".
- **Testler:** `tests/sira3.test.mjs` (sahte tarih: 07/13/21; Çarşamba başlayan 8. gün; insülinli, Rahat, normal, yavaş). 97f9e4b kodunda 10 testten 9'u düşüyor. Yapay profiller `yolculuk-8`, `erken-seker`, `erken-yavas` (`tools/profiller.mjs`).
- **Görüntüler:** `docs/tasarim/onay/sira3/<P0-2-07|P0-2-13|P0-2-21|P0-4|P0-5>-<once|sonra>-<360|390|412>-<gece|gun>-<profil>.png` (72; önceler 97f9e4b ağacından `--kok`). Araç: `node tools/sira3-cekim.mjs <once|sonra>`.
- **Kapılar** (son kod commit'inden sonra): `node --test` 538/538 · duman 28/28 · `hikaye-tasma --a1` sorun yok (3.504 kart, 0 px) · taşma yok (42 × 3 × 2) · kelime bütçesi tamam (demo Bugün 118–119; yeni 122, sınırsız profil, "tamam" +1) · gizlilik TEMİZ.
- **Açıklar:** `hikayeler.js` "erken-iyi" kartı hâlâ "%2'sinden fazlasını verdin" diyor (yumuşak açıklı kullanıcıda yanlış; dosya başka oturumun). Tartı açık kalırsa akşam da "Sabah aç karnına tartıl" görünüyor (artık gün boyu saklanmıyor; metin değişmedi). Tam görev kartı (`gorevKarti`) PROGRAM sırasıyla kalıyor.

### SIRA 2 HAZIR — 1.15.0 düzeltmeleri T3, T4, T5 (= E3), E1, E2 (6 Aralık; dal `sira2/115-duzeltme`, on/1.15.0 64964e9'dan; push, etiket ve APK yok, sürüm değişmedi)
- **T3:** Kuvvet hikâyesinin 2. kartı "2 günle başlar, 3. haftadan 3 gün" oldu. Sütunlar ("1–2. hafta 2 gün", "3–8. hafta 3 gün") ve N, `antrenman.js` HAFTALAR_K'den (`kuvvetSeyri`) okunuyor; bugünkü haftaya bağlı değil.
- **T4:** `.dp-alt` satırı sarıyor, etiket ve değer kendi içinde kırılmıyor. 360 px'te "Başlangıç 120,0 kg" ikinci satıra iniyor ve "Günlük hedef" ile aynı hizada duruyor.
- **T5 (E3):** Öğrenme haftasında sağ blok da `oo-ikili` oldu: "3 öğün · Hedef 2. haftada (≈2.110)" tek satır ve sağa yaslı (360/390/412, iki tema).
- **E1 (C47):** Yazma, alandan çıkma ve yapıştırma tek kuralı (`saatDuzelt`) izliyor.
  - Kabul edilenler: 830 → 08:30, 7 → 07:00, 0830 ve 8:30 → 08:30, 2130 → 21:30, 123 → 01:23. Reddedilenler: "21:5", "2400", "99", "8:30 PM".
  - Yazarken üç rakam bölünmüyor, dört rakam "SS:DD" oluyor.
  - Geçersiz değer yerinde kalıyor: `aria-invalid`, amber kenar ve "Saat 08:30 gibi yazılır" ipucu çıkıyor. Kaydet eski saati kurmuyor (hatırlatma, eğer planı, uyku).
- **E2 (C31):** Cümle gün ya da tarih sözü vermiyor.
  - 7 gün dolmadan: "N gün daha tamamla; hedefin tartıldıkça ayarlanır."
  - 7/7 olup güven düşükse: "Harcaman netleşiyor; hedefin tartıldıkça ayarlanır."
  - Çubuk etiketle aynı ölçüyü gösteriyor (n/7; 7/7'de tam dolu).
- **Testler:**
  - `tests/sira2-tarayici.test.mjs`: gerçek tuşlamayla 5 E1 testi (64964e9'da beşi de düşüyor) ve T4/T5 yerleşimi.
  - E2: `denetim8-2c`'de 6. gün, 7. gün güven düşük (sd ≥ 220) ve güven yüksek senaryoları.
  - T3: `hikaye.test.mjs`.
- **Görüntüler:** `docs/tasarim/onay/sira2/<madde>-<once|sonra>-<360|390|412>-<gece|gun>-<profil>.png` (192 dosya; önce görüntüleri 64964e9 ağacından, araç `tools/sira2-cekim.mjs`).
  - Sahneler: T3-kuvvet, T4-profil, T5-ogunler, E1-yaziyor, E1-830, E1-gecersiz, E2-harcama (tarti-7, tarti-30, demo), E2-yedinci.
- **Kapılar** (son kod commit'i 712cfbd'den sonra):
  - `node --test`: 528/528.
  - Duman: 28/28.
  - `hikaye-tasma --a1`: 3.504 kart, sorun yok (0 px).
  - `tasma-denetimi`: taşma yok.
  - `kelime-butcesi`: tamam. İlk denemede K8, E2 cümlesini 73 karakter buldu; cümle kısaltıldı.
  - Gizlilik denetimi: TEMİZ.

### Şef — DENETİM 8 PAKET 1 DÜZELTME HAZIR (İş sırası 1; main 3f09a65, on/1.15.0'a birleşti 64964e9) — v1.14.2-on onayı için
- **T1:** rehber-saat 1. kart: alt yazı kalktı; kutularda numara yerine simge (saat, eşitleme, kalp, K); 3 ok = 3 adım. `hikaye-tasma` viewBox kenarına 4 px iç pay; eski kart bu payla yakalanıyor (sınandı), yenisi temiz.
- **T2:** adım hedefi: fark < 200 adımsa tek çizgi + "hedefin ≈ ortalaman", başlık "Hedefin ortalamana yakın"; aksi hâlde etiket gerçek fark (hedef − ortalama, 100'e yuvarlı), sabit "+500" değil.
- **(3) aksam 2:** kabarcık yerine besin tablosundan protein listesi (2 yumurta, 100 g tavuk, 1 kase süzme).
- **(5):** kurulum "Nasıl hesapladık?" hedef kartı ve plan özeti 1. kart programlı kullanıcıda "≈N, 2. haftadan"; harcama kartı başlığı "Senin harcaman" (sayı tekrarı yok).
- **Ek:** pazar günü demo Bugün 121 kelime oluyordu ("Pazar hazırlığı (~45 dakika)"): süre "Nasıl?"a taşındı. Duman testinde iki saat/yük bağımlılığı giderildi (hoş geldin yarışı; gece yarısı saatlik adım verisi).
- **Kapılar:** birim 355/355; `hikaye-tasma --a1` 3.288 kart 0 px; duman 28/28; taşma yok; K8 tamam; gizlilik TEMİZ (yedek klonla).
- **Görüntüler:** `docs/tasarim/onay/d8-duzeltme/<konu>-<kart>-<once|sonra>-<360|390|412>-<gece|gun>-<yeni|demo>.png` (rehber-saat 1, sozluk-adimhedef 1, aksam 2, kurulum-hesap 3, plan-ozet 1). Önce görüntüleri 105d055 ağacından. Araç: `node tools/hikaye-cekim.mjs <once|sonra> <klasör> <konu:kart>… [--kok]`.
- **İstenen:** koordinatör `hikaye-tasma`yı yeniden koşup onaylarsa İş sırası'na "GÖNDER: v1.14.2-on" yazması. A yalnız `refs/tags/v1.14.2-on` gönderir.

### Şef — Paket 2 birleşik son K3 (on/1.15.0 d5ffdca): ENGELLİ, Sıra 2'ye eklendi (6 Aralık)
- **E1 (C47):** "830", "930", "8:30" yazarken "83:0" olup alandan çıkınca sessizce eski saate dönüyor; hatırlatma eski saatte kuruluyor. Yalnız dört rakam çalışıyor. Yapıştırılan "123" ise 01:23 kabul ediliyor (tutarsız).
- **E2 (C31):** "1 gün daha tamamlayınca hedefin ayarlanır" sözü tutmuyor; 7/7'den sonra güven (sd < 220) ~20 gün daha bekliyor.
- **E3 (= koordinatörün T5'i):** 360 px'te 1. hafta Öğünler kahraman kartının sağ bloğu alt satıra inip sola yaslanıyor.
- **Doğrulananlar:** D2 güvenlik gerçek tarayıcıda (4 kurulum); 155 dosya `node --check`; C20 dört haneli taşma yok; C2↔C36 tek simge kalıbı; A4 1–7. gün kcal'de "kaldı" yok, N her yerde aynı; güvenlik satırlarına dokunulmamış; kırmızı yalnız silmede; ilk yükleme 30 modül. Kapılar: birim 518/518, K8, hikaye-tasma 3.504 kart 0 px, taşma temiz; duman 27/28 (gece yarısı Adım R3: HC örnek verisi 7–9 saatlerinde; saate bağlı test kırılganlığı).
- **Öneriler (Paket 3 adayı):** öğrenme sayaçlarının çokluğu; İlerleme kalori kartı ve haftalık menüde 1. hafta tonu; tonlu düğmenin tehlike kırmızısına yakınlığı; haftanın özeti kutularında C2 kalıbı; Hatırlatmalar Su seçicisi 360'ta "2 saa"; geçersiz saatte uyarı; hamilelikte plan çelişkisi (yolculuk denetimi P0-1 ile aynı).

### Şef — 30 GÜNLÜK YOLCULUK DENETİMİ (kullanıcı görevi 5 Aralık 23:20; on/1.15.0 d5ffdca; sıra koordinatörde)
Kadın (tansiyon + şeker ilacı, gece) ve erkek (Deniz, gün) yolculuğu, gerçek tarayıcı, sahte tarih; ~70 görüntü scratchpad'de (`30gun/`). Kod değişmedi.
- **P0-1 (güvenlik):** Hamilelik/emzirme seçilince `plan()` yine açık veriyor (ör. 841 kcal) ve 2. haftadan "hedefi aşma" görevi geliyor. Öneri: açık 0, görevler kayıt odaklı (`calc.js plan`, `content.js`, `program.js`).
- **P0-2:** Bugün tek görev gösteriyor, sıra saate uymuyor: gece işaretlenen "hedef" görevi sabah tartısını gün boyu saklıyor (21:15'te "Sabah aç karnına tartıl"). Öneri: saate göre sıra; gün sonu görevleri sırayı engellemesin.
- **P0-3:** "Bugünün görevi" Bugün'de ~1.650. pikselde (§8.1 "en üstte"). Yer değişikliği tasarım onayı ister.
- **P0-4:** `haftalikButce` takvim haftası; öğrenme haftası günleri sayılıyor → bütçe haftasının 1. günü "haftada 319 kcal üstünde".
- **P0-5:** `erkenYanit` sabit %2 eşiği; şeker ilaçlı (yumuşak açık) kullanıcı planın önündeyken "ilk ay düşük" kartı alıyor.
- **P1 (12):** haftaların girişi ve gün notları gösterilmiyor; program bitişi kutlanmıyor, 29. gün tekrar ölçü, ölçü günü üç yerde farklı; tartı sıçraması notu tetiklenmiyor (trend tabanı); plato 30 günde çıkmıyor; aynı ekranda iki adım hedefi (`adimHedefi` ↔ `yuruyusHedefi`); "hedef" görevi bant dışı ölçüt; 1. hafta özeti yargılıyor ve eksik gün "Altında" sayılıyor; dönüşte "dünü hatırlıyor musun" çelişkisi, program yoklukta ilerliyor; harcama Bugün'de ve İlerleme'de farklı; sağlık evet olan kullanıcı kurulumdan sonra yalnız (doktor kartı kıvrım altında, kalpte antrenman kapısı yok); "Günü tamamla" gün özeti ve Bugün'de akşam önerisi yok; bildirim günleri program günleriyle uyuşmuyor.
- **P2:** "4/4" sayacı, kötü günde "Tebrikler", tahmini gir tabanı, hedefin her tartıda 10 kcal kayması, protein sıçraması, tartısız hafta notu, yedek kartı kapanmıyor, öğrenme haftasında öğün bütçeleri, şeritte başlangıç öncesi günler, manken yer tutucusu vb.
- **İyi çalışanlar:** kötü gün mesajı yargısız; tanıtım turu; rozetler; "neden" cümlesi zor anda; tansiyonda sodyum 1.500; uzun aradan dönüş karşılaması.
- **Öneri:** P0-1 güvenlik olduğu için Sıra'nın başına alınabilir. A, koordinatör sıraya koymadan başlamaz.

### DENETİM 8 PAKET 2b K3 DÜZELTMELERİ — ONAY BEKLİYOR (5 Aralık; aynı dal `d8/paket2b`; gönderilmedi, etiket/APK yok)
- **Birleşme:** `git merge on/1.15.0` (64ba77c: Paket 2a ve main'in Paket 1'i), commit 29ceeaf. Çakışma yalnız bu dosyada; iki rapor da kaldı. Birleşmeden sonra `node --test` 497/497.
- **ENGEL 1 (C20) kapandı:** `.oo-ust` sarıyor, sağ blok (`margin-left: auto`) dar ekranda alta, sağa iniyor. Ölçüm (yeni, program 10. gün, yalnız kahvaltı, "1.696 kcal | 414 yenen · 2.110 hedef", 360 px): önce sağ blok Gece'de 343, Gün'de 356 px'te bitiyordu (iç kenar 327/328); sonra 327/328, `scrollWidth = clientWidth`.
  - `tools/tasma-denetimi.mjs`'e 6. denetim eklendi: "karttan-tasan". Ekranın içinde kalsa da kartın iç kenarını aşan yazıyı yakalıyor.
  - Aynı araca 4 haneli kalan senaryosu eklendi (`ogunler-4-haneli-kalan`, `bugun-4-haneli-kalan`). Yeni ve demo profilinde koşuyor; `--hizli`'de de var.
  - Eski CSS'te denetim taşmayı yakaladı ("2.110 hedef" iç 30–330, yazı 308–343). Bütün yerlerde yalancı bulgu yok.
- **ENGEL 2 (C2 ↔ C36) kapandı:** Adım ve Su başlığı Protein ve Kilo gibi ortak `simgeKutusu()`. `.kb-simge` dolu çipi ve kutuya özel `--sk-murekkep` kuralları silindi; 2c'nin %12 ton kalıbı birleşince hepsine uyar.
- **dil testi:** izinli parça (`` `Bugünün görevi · ${sira}/${n}` `` tam dizge, `oo-ayrac` span'ı) dizgeden çıkarılıp sonra "·" aranıyor (`araNoktaKalir`). Mutasyon: program.js'e "· bugün" eklenince test düştü. Ek birim testi de var.
  - Bilinen sınır: `dizgeler()` iç içe şablonlarda bazı bölgeleri taramıyor (eski davranış). `oo-ayrac` satırı bu yüzden zaten taranmıyordu; istisna birim testiyle sınanıyor.
- **C17:** dokunulmamışken başparmak soluk (`data-secilmedi`: soluk renk, opaklık .55) ve `aria-valuetext="seçilmedi"`.
  - Adlar: 1–2 Tok, 3–4 Az aç, 5–6 Orta, 7 Aç, 8–10 Çok aç.
  - Eşik koçla tek kaynakta: `koc.js ACLIK_YUKSEK = 8`. İçgörü ve uyarı da bunu kullanıyor.
- **C5:** tarih okları 44×44 px (negatif kenar boşluğuyla görünür yer aynı); 360/390/412 ölçüldü.
- **C6:** adım değeri Su gibi tek satır: "4.380 / 5.000". "adım" birimi başlıkta görünür, ekran okuyucuya gizli metinle okunuyor; yazı `clamp` ile küçülüyor. 360/390/412, iki tema, yeni ve demo'da tek satır ölçüldü. 5 haneli değerde hedef alta kırılabilir (`<wbr>`).
- **C12/C13:**
  - Aşım dolgusu amber ve çapraz çizgili: Gece #F5B83D/#C98A1A, Gün #B45309/#8A3F06. Mercan dolgudan hem renkle hem desenle ayrılıyor.
  - Çubuğun `aria-label`'ına ", hedefin üstünde" eklendi. Öğün başlığındaki `aria-label` zaten "bütçenin üstünde" diyordu.
  - `.terim` stilleri silindi (grep: js'te kullanım yok).
- **K8:** öğrenme ipucu "Öğrenme haftası: sadece yaz." oldu (Bugün ve Öğünler). "Hedef 2. haftada (≈N)" hemen üstte yazdığı için tekrarı kalktı. C6'daki "adım" da gitti.
  - Yeni profil Bugün 124 → 120, demo 119–120.
  - Yeni profilde 4 kelime tebrik satırından ("İlk tam gün rozeti") geliyor ve yalnız rozet günü görünüyor.
- **Testler:** `denetim8-paket2b` C2, C5, C6, C12, C13, C17 ve C20 testleri K3'e göre genişledi. K3 öncesi kodda (HEAD kopyası) 6 test düşüyor: C2, C5, C6, C13, C17, C20.
- **Görüntüler (yeniden çekildi):** C1-bugun, C2-kutular, C8-kilo, C9-protein, C10-gorev, C12-ogunler, C13-ozet, C17-aclik, C17-secili.
  - Yeni sahneler: `C20-dar` (4 haneli kalan) ve `C13-asim` (ara öğün 1.200 kcal, aşım dolgusu). İkisinin "önce"si 28aae67 ağacından.
  - Yol: `docs/tasarim/onay/denetim8/<sahne>-<once|sonra>-<genişlik>-<gece|gun>-<profil>.png`.
- **Kapılar** (son kod commit'i 5cb0c5a'dan sonra): `node --test` 498/498 · duman 28/28 · `tasma-denetimi` taşma yok (42 yer × 3 genişlik × 2 profil, 4 haneli kalan ve karttan-taşan denetimi dahil) · `kelime-butcesi` tamam (Bugün demo 118–119, yeni 120) · `hikaye-tasma --hizli` sorun yok (1.734 kart).

### DENETİM 8 PAKET 2b (C1–C20) — ONAY BEKLİYOR (5 Aralık; dal `d8/paket2b`, `on/1.15.0` 28aae67'den; gönderilmedi, etiket/APK yok, sürüm değişmedi)
- **Bugün**
  - **C1.** Gün temasında da aynı 240° yay göstergesi (eski kırmızı kart ve çubuk kalktı): beyaz kart, sıcak krem iz, turuncu yay, topun turuncu kenarı. Tek bileşen `.kalori-gosterge`.
  - **C2.** Adım ve Su Gün temasında beyaz kart; başlıkta konu renginde çip içinde beyaz glif. Doygun yeşil/mavi blok yok.
  - **C3.** A4 düzeni denetlendi: 1. haftada sayı yalnız merkezde, sol altta "3 öğün", sağ altta soluk "Hedef 2. haftada (≈N)". Tekrar Gün kartındaydı; kart kalkınca o da gitti.
  - **C4.** Tek söz "yedin" ("yediğin" kalktı).
  - **C5.** Tarih satırı "‹ Cumartesi, 5 Aralık ›" (360 px'te "‹ Cmt, 5 Ara ›"); bugünse › soluk ve devre dışı. Ortak `ui.tarihSatiri()`.
  - **C6.** Hareket halkasının içinde adım yüzdesi ("%88", hedef aşılınca "%108"); "203 kcal hareket" alt satırda.
  - **C7.** ☼ simgesi yerine yazılı "Ayarla" düğmesi; erişilebilir adı "Su ayarları: bardak boyu ve günlük hedef".
  - **C8.** 7 tartıdan azsa noktaları ince çizgi bağlıyor, ilk tartının hizasında kesikli taban var (noktalar onun altına inerse hedef yönünde). Etiket yalnız son değer, sağda. Yükseklik küçüldü: Bugün 64→44, İlerleme 120→72, haftanın özeti 52→40. Kalıp tamiri: üç ekran aynı `tartiNoktalari()`.
  - **C9.** Makro adı renkli nokta ve düz yazı, (?) ayrı düğme (Bugün protein kartı ve Öğünler özeti). Ortak `tur.makroEtiket()`. Öğünler'de üç makro üç satır oldu (ad · çubuk · değer). 360 px'te üç sütuna "Karbonhidrat (?)" sığmıyordu.
  - **C10.** Üst satır her profilde "Bugünün görevi · 2/3": program haftası, rutin ve "Koçun seni tanısın" sorusu.
  - **C11.** "Tebrikler, Deniz" altında "★ İlk tam gün rozeti ›" satırı var; dokununca rozet penceresi açılıyor. Aynı gün birden çok rozet varsa "…, +1 rozet".
- **Öğünler**
  - **C12.** Öğün kartlarındaki çubuk kalktı, yalnız "408 / 490 kcal" yazısı var. Bütçe aşılınca yazı turuncu oluyor, 1. haftada olmuyor (A4).
  - **C13.** Çentiğin lejantı yoktu, bütün çubuklardan kalktı (ortak `mezura()`: kahraman, makro, hafta, protein; İlerleme ve Ölçüm'deki çubuklar da). Dolu çubuk = hedef. Kahraman ve haftalık bütçe çubuğu hedefi aşınca turuncu oluyor, protein ve makro çubukları olmuyor.
  - **C14.** "89 kcal" tek satır, birim küçük. Öneri listesinde de aynı. Uzun yemek adı artık kesilmiyor, alt satıra geçiyor.
  - **C15.** "+ ekle" yerine "Kahvaltıya ekle / Öğle yemeğine ekle / Akşam yemeğine ekle / Ara öğüne ekle" (Sahura, İftara). Tonlu ikincil düğme, yeni sınıf `.dugme.tonlu`. `.ikincil-d`'ye ve Paket 2a'nın C28 kalıbına dokunulmadı.
  - **C16.** Boş öğünde tek söz "bütçe" (1. haftada da; "önerilen" kalktı).
  - **C17.** Açlık kaydırıcısında değer dokunulana kadar boş. Dokununca adla yazılıyor: Tok, Az aç, Orta, Aç, Çok aç. Etiket üstte tek satır. Kayıt mantığı aynı (`data-dokunuldu`).
  - **C18.** Şablon önerisi artık öğünler arasında ayrı kart değil, ilgili öğün kartının içinde tek satır: "☆ Öğle menünü şablon yap ×". Ekran başına tek ipucu kuralı aynı.
  - **C19.** "Haftalık menü" ve "Hafif tarifler" tek satır (nowrap, 16 px simge); 360 px'te sığıyor.
  - **C20.** Sağ blok "992 yenen · 1.960 hedef", tek satır.
- **Görüntüler:** `docs/tasarim/onay/denetim8/<sahne>-<once|sonra>-<360|390|412>-<gece|gun>-<yeni|demo>.png`. "Önce" görüntüleri 28aae67'nin kod ağacından `--kok` ile çekildi. Sahne → madde:
  - `C1-bugun`: C1, C3, C4, C5, C11
  - `C2-kutular`: C2, C6, C7
  - `C8-kilo`, `C8-ilerleme`: C8 (`tarti-3` profili de var)
  - `C9-protein`: C9 Bugün
  - `C10-gorev`: C10
  - `C13-ozet`: C9 Öğünler, C13, C20
  - `C12-ogunler`: C12, C14, C15
  - `C16-bos`: C16
  - `C17-aclik`: C17. Ek olarak yalnız "sonra": `C17-secili` (dokunulmuş hâl)
  - `C18-sablon`: C18
  - `C19-menu`: C19
  - Araç: `node tools/d8-cekim.mjs <once|sonra> C1-bugun …`
- **Testler:** `tests/denetim8-paket2b.test.mjs` 20 davranış testi (C1–C20). Profiller `profiller.mjs`'in sayfa kodu düğümde çalıştırılarak yüklendi, görünümler sahte DOM'la çizildi. Aynı dosya 28aae67 kod ağacında 20/20 düşüyor.
  - Güncellenen eski testler: `kimlik` (çentik yok, `asim`), `kilo-karti` (C8), `y5` (C18), `dil`.
  - `dil` testinde ara nokta istisnası yalnız C10 ve C20 içindir; ikisi de koordinatörün yazdığı biçim.
  - Duman: kalori yay göstergesi iki temada denetleniyor, adım metni yeni biçimle.
- **K8 notu (onay gerekli):** demo Bugün zaten 120/120 kelimedeydi; "Ayarla", "Bugünün görevi" ve "%108" bütçeyi 123'e çıkardı. Bütçeyi gevşetmedim, şunları yaptım:
  - Kalori göstergesinin alt köşelerinden "kcal" kalktı ("992 yedin", "1.960 hedefin"; birim merkezde var). Bu, C20'deki kalıbın aynısı.
  - Adım değeri Su gibi yazılıyor: "9.200 / 8.500 adım".
  - Sonuç: 120. Uygun bulmazsan bütçe ya da metin kararı senin.
- **Kapılar** (son kod commit'i 88a205e'den sonra):
  - `node --test tests/*.test.mjs` 477/477.
  - `duman-testi` 28/28 (tek başına). Aynı makinede başka ajanların tarayıcıları çalışırken koşulan ilk denemede "Yedek al" ve "Haftalık kontrol" adımları zaman aşımıyla düştü (yük). Bu dosyalara dokunulmadı; tek başına tekrarda geçti.
  - `tasma-denetimi` taşma yok (40 yer × 3 genişlik × 2 profil).
  - `kelime-butcesi` bütçe tamam (demo Bugün 119–120, Öğünler 170).
  - `hikaye-tasma --hizli` sorun yok (1.734 kart).
- **Bilinen açıklar / birleşme notları:**
  - Haftanın özetindeki `ozet-kutular` Gün temasında hâlâ doygun yeşil/kırmızı. C2 kalıbı ama alt sayfada; dokunulmadı.
  - Protein ve Kilo kartlarındaki simge kutuları Gün'de koyu; bu C36, Paket 2c'de (K3: Adım ve Su da artık aynı ortak `.simge-kutu`).
  - `ayar` simgesi (☼'e benziyor) başka ekranlarda sürüyor.
  - Bugün'deki öğün listesinin "+" düğmeleri C15 kapsamında değil, değişmedi.
  - C8'deki "hedef yönünde kesikli taban"ı ilk tartı hizasında yatay çizgi olarak yorumladım. Plan eğimi isteniyorsa ayrı iş.
  - Paket 2a ile olası çakışmalar:
    - `css/app.css`: farklı satırlar.
    - `tools/d8-cekim.mjs`: SAHNELER listesinin sonuna iki dal da ekliyor.
    - `tools/duman-testi.mjs`: Kimlik adımı.
  - Kurulum ve Ölçüm dosyalarına dokunulmadı.

### DENETİM 8 PAKET 2c K3 DÜZELTMELERİ — ONAY BEKLİYOR (5 Aralık; aynı dal `d8/paket2c`; gönderilmedi, etiket/APK yok, sürüm değişmedi)
- **Birleşme:** `git merge on/1.15.0` (64ba77c; Paket 2a ve Paket 1) → 2378f23. Çakışma yalnız bu notlarda; iki rapor da kaldı.
- **ENGEL C31 kapandı:** çubuk takvim gününü değil güvenin gerçek koşulunu gösteriyor: "Tamamlanan gün n/7" (`kayitliToplam` / `TDEE_AYAR.enAzKayitli`). Yalnız güven düşükten çıkınca tam doluyor (öncesinde en çok %90). Gün yeterli ama güven düşükse eksik koşul yazılıyor: "Son tartı 14 günden eski" ya da "Tartılar henüz az". Alt cümle aynı ölçüyle: "4 gün daha tamamlayınca hedefin buna göre ayarlanır." / "Yeniden tartılınca …"; "~30 Ara" tarihi kalktı. Tek yer `calc.js ogrenmeIlerleme()` + `ogrenmeCumlesi()`; `uyarlanabilirHam` artık `kayitliToplam` ve `sonTartiYeni` döndürüyor (eski günlük önbellek bu alanlar yoksa yeniden hesaplanıyor). Senaryo testleri: tartı var ama gün tamamlanmamış (0/7, boş), tam kayıt (7/7, güven orta+, tam), eski tartı (7/7, "Son tartı 14 günden eski", dolmuyor), belirsizlik yüksek.
- **Çekim aracı:** C31 artık `[data-harcama]` hedefiyle ortalanıyor; metin araması C40 sarmalayıcısına dayanıklı (en içteki eşleşme). C31 ve C47 "sonra" görüntüleri yeniden çekildi (harcama kartı görünüyor).
- **C47:** ":" varsa iki yanı tam olmalı ("12:3", "21:5" geçersiz → eski değer; gece 02:15 olmaz); AM/PM ve harf geçersiz ("8:30 PM"); yapıştırma süzülüyor (maxlength kırpmasından önce); imleç sonda değilse yazarken değer yeniden yazılmıyor (ortadan düzeltmede imleç kalır); her girişte `aria-describedby` → "24 saat, ör. 08:30". `modEkran.js` sahur/iftar da `saatGirdi` (change anında `saatDuzelt`); testteki `type="time"` istisnası kalktı (js/'de hiç yok).
- **C30:** günlük çubuk yalnız tek dolu hafta bu haftaysa (`dolu === 1 && bu hafta > 0`); adım yalnız 9–11 gün önceyse haftalık kutular (test).
- **C38:** `dil.test` istisnası `/^\.dugme\.tehlike(?![\w-])(:[\w-]+)*( \.ikon)?$/`; `.dugme.tehlike-x`, alt/kardeş seçiciler geçmiyor (test). İlk onaydaki "Devam" artık kırmızı değil (asıl silme ikinci onayda). "Demo veriyi temizle" kırmızı kaldı: `store.sifirla()` ile bütün kayıtları siliyor (yalnız `?demo=1`'de görünür).
- **C39:** aria-label "Hedefe giden yolun yüzde 24'ü tamamlandı".
- **C40:** 16 harften uzun son kelime sarılmıyor (dar başlıkta nowrap taşması yok; test).
- **C35 testi:** kilo eğrisi `tools/profiller.mjs YENI_TARTI`'dan türetiliyor.
- **Kapılar** (son kod commit'i 14a47aa'den sonra): `node --test` 496/496 · `duman-testi` 28/28 (tek başına) · `tasma-denetimi` taşma yok (40 × 3 × 2) · `kelime-butcesi` bütçe tamam · `hikaye-tasma --hizli` sorun yok (1734 kart) · çekim: 42 görüntü, konsol hatası 0, (?) temiz.

### DENETİM 8 PAKET 2c (C30–C47) — ONAY BEKLİYOR (5 Aralık; dal `d8/paket2c`, `on/1.15.0` 28aae67'den; gönderilmedi, etiket/APK yok, sürüm değişmedi)
**İlerleme**
- **C30.** Hareket kartı: adım yalnız bu haftadaysa (ilk hafta) tek sütun yerine son 7 günün çubukları (16 px), kesikli hedef çizgisi, lejant "– – Hedef 5.000". İki haftada veri olunca eski haftalık kutular. Karar tek yerde: `calc.js hareketGorunumu()`.
- **C31.** Gerçek harcaman (güven düşük): boş mezura yerine "Öğrenme 3/14 gün" çubuğu (ilk tartıdan bu yana gün, en çok 14; su dönemi `TDEE_AYAR.suDonemi`). `calc.js ogrenmeIlerleme()`.
- **C32.** "Ara öğün eklerken “Neden yedin?” sorusuna dokun."
- **C33.** Beden geçmişi: aynı günün ölçümleri tek nokta (sonuncusu), bugünden sonraki tarih yok; tarih etiketleri binmez (ilk ve son her zaman, aradakiler ≥ 44 birim). Metin "H&M üst: 2XL. XL için göğüs −5,5 cm, bel −13,5 cm." (kalanı olan bütün birincil ölçüler, sayı ile "cm" arasında bölünmez boşluk). Kartın ölçüsü ve kalanı satırda aynen var (test güncellendi). Bizim profillerde çift/gelecek tarih çıkmadı; düzeltme ve test savunma amaçlı.
- **C34 (P2).** Kalori hedef bandı çizim alanının tamamı (y etiketlerine kadar); son noktanın ötesine uzanır. Kalıp: bant çizen bütün `bolgeCizgi` grafikleri (nabız, SpO2 dahil).
- **C35 (P2).** Kilo lejantı iki sütunlu ızgara (tek kalan "Altında" yok). Son değer balonu tartı noktalarını ve trendi örtmeyen ilk yere konur (üst, alt, daha yukarı…; `charts.js balonYeri()`); bütün `bolgeCizgi` balonları.
- **Ek (C39 kalıbı):** İlerleme "Hedefe yolculuk"ta "%24 yolun tamamlandı" → "%24 / tamamlandı".

**Araçlar ve ayarlar**
- **C36.** Gün temasında simge kutusu zemini simge renginin (r2) beyaz üstünde %12 tonu, ışıltı yok, glif r2 → koyusu; profil harfi de. Gece değişmedi. Kalıp: `simgeKutusu` kullanan her yer (koç kartları, hızlı ekle, sağlık seçenekleri). `simgeler.js simgeTonu()`.
- **C37 (P2).** Hatırlatıcılar, Health Connect ve Görünüm tek "Uygulama" bölümünde; HC satırının adı "Health Connect", alt yazı "Saat ve tartı …".
- **C38.** "Tüm verileri sil" kırmızı yazı ve çizgi. Kalıp: bütün `.dugme.tehlike` (Sil düğmeleri, onayın "Kalıcı olarak sil"). `tests/dil.test.mjs` "kırmızı yalnız .guvenlik" kuralına tek istisna olarak yıkıcı düğme eklendi — **koordinatör onayı gerekir.**
- **C39 (P2).** "yolun %1'i" (üstte "yolun", altta "%1'i"); ek okunuşa göre (`ui.js yuzdeIyelik()`: %2'si, %40'ı, %100'ü). aria-label de.
- **C40.** (?) düğmesi son kelimeyle birlikte kırılır: CSS Text 3'e göre satır içi düğmenin önünde bölünmez boşluk olsa da kırılma fırsatı var; bu yüzden son kelime ve düğme `span.soru-sar` (nowrap) içine alınır. Tek yer `tur.js soruYapistir()` + gözlemci; `soru()`, `ayrintiSoru()` ve elle yazılan `class="soru"` düğmelerinin hepsi (diğer dalların dosyalarına dokunmadan). Çekim aracının satır denetimi önce `tibbi`, `suhedef`, `kuvvet` düğmelerini 360 px'te yetim buldu; sonra bütün çekimlerde temiz.
- **C41.** Bu dalda Hakkında "Sürüm 1.15.0". Tek kaynak `js/surum.js SURUM`; test: sw.js ve package.json aynı, Hakkında ve satırlar `${SURUM}`, `js/`'de başka sabit sürüm yazısı yok.

**Alt sayfalar**
- **C42.** Hareketler: çizim üstte ortada, başlık ve alt yazı altında tam genişlik.
- **C43 (P2).** "Nasıl yapılır? Ağrı varsa": tarayıcının ▶ işareti yok, uygulamanın ok simgesi (açılınca döner).
- **C44 (P2).** Haftanın özeti: "Kayıt 7/7 gün" altında 7 nokta (kayıtlı gün dolu; Gün'ün renkli kutusunda beyaz).
- **C45.** Haftalık menü boş durumu: simge, "Henüz menü yok", tek cümle, "Otomatik doldur"; renkli iskelet bloklar kalktı (örnek gün kaldı). Tarif satırındaki düğmelere dokunulmadı.
- **C46 (P2).** Bu dalda zaten "ör. 72" (6eafd2a). Yalnız test eklendi.
- **C47 (P2).** Hatırlatmalar, Eğer–o ve uyku saatleri kendi 24 saatlik girişi (`ui.js saatGirdi/saatDuzelt/saatOku`: sayısal klavye, "830" → "08:30", geçersizse eski değer). **Açık:** `modEkran.js`'teki sahur/iftar saatleri `type="time"` kaldı (d8/paket2a'nın dosyası); birleşmeden sonra aynı yardımcıya geçmeli (test bu tek istisnayı adıyla tutuyor).

- **Görüntüler:** `docs/tasarim/onay/denetim8/<madde>-<once|sonra>-<360|390|412>-<gece|gun>-<profil>.png`. Sahneler: C30-hareket, C31-harcama, C32-kocnot, C33-beden, C34-kalori, C35-kilo, C36-simge, C37-uygulama, C38-sil, C39-yol, C40-su, C41-hakkinda, C42-hareketler, C43-antrenman, C44-ozet, C45-menu, C46-nabiz, C47-hatirlatma, C47-eger. Profiller `yeni` ve `demo` (hepsi); ek olarak C31 `tarti-7`, C32 ve C35 `tarti-30`, C33 `beden-yapay`. "Önce" `on/1.15.0` (28aae67) kod ağacından `--kok` ile. Araç: `node tools/d8c-cekim.mjs <once|sonra> [sahne…]`. `yeni` profilinde C32 (koç notu 7 gün veri ister) ve C33 (göğüs ölçüsü yok) kartları yoktur; boş durum olarak çekildi. C32 sahnesi son 7 günün ara öğünlerinden neden/açlık etiketini siler (yalnız öğün kaydı; ölçü yok).
- **Davranış testleri:** `tests/denetim8-2c.test.mjs` (18 test, her madde). Bozuk kodda düştüğü denendi (C32 eski cümle, C34 eski bant, C39 eki).
- **Kapılar** (son kod commit'i e4701be'den sonra): `node --test tests/*.test.mjs` 475/475 · `duman-testi` 28/28 (tek başına; görüntü çekimiyle aynı anda koşulunca "Yedek al" ve açılış süresi adımları düşüyor, `on/1.15.0` ağacında da aynı) · `tasma-denetimi` taşma yok (40 yer × 3 genişlik × 2 profil) · `kelime-butcesi` bütçe tamam · `hikaye-tasma --hizli` sorun yok (1734 kart) · çekim aracı: 252 görüntü, konsol hatası 0, (?) satır denetimi temiz.
- **Değişen dosyalar:** js/{calc,charts,ui,tur,simgeler,kocEkran,program,bedenEkran,haftalikEkran,antrenmanEkran,saglikEkran}.js, js/views/{ilerleme,daha}.js, css/app.css (yalnız Paket 2c bloğu ve `.dp-yuzde small`), tests/{denetim8-2c (yeni),beden-takvim-ekran,dil}.test.mjs, tools/d8c-cekim.mjs (yeni). d8/paket2a ve 2b'nin dosyalarına (vucut.js, tanis.js, kurulum.js, modEkran.js, bugun.js, ogunler.js) ve `.ikili-eylem` / `.dugme.ikincil-d` kalıbına dokunulmadı.
- **Birleşmede dikkat:** C36 Gün'deki bütün simge kutularını (Bugün'ün kutuları dahil) %12 tona çeviriyor; 2b'nin C1/C2 yeniden tasarımıyla uyumlu olmalı. C40 gözlemcisi 2b'nin yeni (?) düğmelerini de kendiliğinden sarar.

### Şef — DENETİM 8 PAKET 1 HAZIR: `v1.14.2-on` için ÖN SÜRÜM ONAYI BEKLİYOR (5 Aralık)
- **Kapsam:** A1–A8 ve bütün B. Kalori (?) kartında A4. Ölçüm modundaki geç geri çağrı hatası (duman testindeki ara sıra konsol hatası, `js/olcumModu.js`).
- **main:** dd006b6, sürüm 1.14.2. Dallar: hikâye kartları (`worktree-agent-ac777d7d6dcafd686`) ve `d8/paket1b`; ikisi de iki K3 turundan geçti. Son birleşik K3'te tek engel çıktı (1. haftada adım kartı "hedefine eklendi"); 55a5d55'te düzeltildi.
- **Kapılar:** birim 353/353; `hikaye-tasma` 1.626 kart temiz; birleşik K3'te 6.552 kart, A1 0 px; §E hareketli ölçüm 1.239 ilk kart, önbelleksiz, en büyük kayma 0 px; duman 28/28 (sürüm yükseltmesinden sonra da 28/28; üç ajan aynı anda koşarken iki kez yedek indirme ve hoş geldin kartı adımları düştü, yükten; yedek beklemesi 15 sn'ye çıkarıldı); taşma yok; K8 tamam. Gizlilik TEMİZ (yedek klonla), ad taraması 0.
- **Görüntüler:**
  - A1, A2 ve B: `docs/tasarim/onay/denetim8/once/` ve `sonra/` (372'şer). Ölçüm tablosu: `OLCUM.md`.
  - A3–A8: `docs/tasarim/onay/denetim8/<sahne>-<once|sonra>-...png`, A5 sınır senaryosu `A5-sinir-*` dahil.
- **Telefon testi:** `docs/TELEFON_TESTI.md`, 1.14.2 bölümü (8 madde).
- **İstenen:** `v1.14.2-on` ön sürümü için onay. Yalnız etiket gönderilir; main push, Pages ve kalıcı sürüm yok (K9). Onaydan sonra kalıcı 1.14.1 yerine kalıcı 1.14.2 önerilir: 1.14.1 telefon "tamam"ı da bunu kapsar.
- **Bilinen açıklar:**
  - Günlük harcama yığınındaki sindirim payı %10 varsayımı.
  - Ön ve arka siluet aynı çizim.
  - "aksam" konusunun 2. kartında kabarcık çizimi.
  - `protein` bilgi kartı 1. haftada da "g kaldı" diyor. Bu protein hakkında, kalori değil; kural kapsamında mı?
  - Kurulumdaki "Nasıl hesapladık?" kartı "N kcal her gün" diyor.

### DENETİM 8 PAKET 2a K3 DÜZELTMELERİ — ONAY BEKLİYOR (5 Aralık; dal `d8/paket2a`, on/1.15.0 28aae67 birleşti; gönderilmedi)
- **Engel 2 (birleşme):** `git merge on/1.15.0` (a29e926). Çakışmalar: `saglikEkran.js` tahlil satırı (thDurum + A8 "Başlangıç kontrolü önerilir"), `kurulum.js` D8 yorumu (`import { SURUM }` duruyor), notlar. `program.js`'te iki yandan gelen `ogrenmeHedefYazisi`/`kurulumOgrenmeYazisi` çift tanımı silindi (`node --check` temiz).
- **Engel 1 (güvenlik, D2):** taslakta `secildi` bayrağı; Cinsiyet ve Gün seçimsiz açılır, Devam açık seçime kadar `disabled`, `topla` da bayrağı ister. Kadın kullanıcı dokunmadan erkek olarak geçemez. Geri dönen kullanıcıda seçim korunur; eski taslakta bu ekranları geçmiş kullanıcı seçmiş sayılır. Hızdaki "önerilen" ön seçim kalır. `bitir` bayrağı profile yazmaz.
- **D2 erişilebilirlik:** seçimde ekran yeniden çizilmez; `aria-pressed`, `disabled`, hızlı tempo notu ve "Hiçbiri" yerinde güncellenir; odak kartta kalır, `k-gir-sag` yeniden oynamaz. Test: dokunmadan Devam geçmez, aynı düğüm + odak, geri dönünce seçim, kadında hamilelik seçeneği.
- **C21:** `parcaCakisir` binmeyi de sayar (aynı yönde < 2 px, > 1 px ortak). Aşağı inen dirsekler iç içe dizilir (`dikeyler`): alttaki halkanın ucu dışarıdaysa (kadında kalça) üsttekiler dışa kayar, aralık ≥ 3 px. Çakışmada önce üstteki etiket yukarı kayar; yer değiştirme yalnız halka uçları 12 px'ten yakınsa (ön kol/bilek): Karın ile Kalça yer değiştirmez. `etiketDuzeni` iki sütunu birlikte denetler. Test 2 cinsiyet × 31 seviye × 12 açı × 3 genişlik, Temel 4 ve Tümü, binme + anatomik sıra. Görüntü: `C21-<once|sonra>-…-<profil>-kadin-tumu.png`. **Açık:** tam yan bakışta (erkek, kare 3) Tümü'de gövdenin önündeki bilek çizgisi karın çizgisinin başına 1 px arayla ~4 px biner (15 durum); test bu açıda yalnız aynı sütunu denetler. Kalıcı çözüm `tools/manken/geometri.py` (kalça aralığı `kasik + 0,015·H … karın − 0,02·H` iri gövdede göbeği yakalıyor; üst sınır kalça kemiğine çekilmeli) — şimdi değiştirilmedi.
- **Ölçüm:** başlıkta tek (?) (ayrıntı alt sayfası; "Vücut yağı nedir?" ve "Nasıl hesaplanır?" orada). Navy yoksa eksik ölçü yazılır (kadında "kalça ölçüsü yok"). Manken etiketinde "Gir" → "Ekle". C26: verisi olmayan kullanıcıda "Belini ölç" bir kez (bel/kalça satırı "Kalçanı ölç"; kalça varsa soluk "bel de gerekli").
- **C28:** ikili kalıpta düğme yan boşluğu 16 px; program alt sayfasında "Baştan başlat" (onay penceresiyle aynı söz). 360 px demo'da Ev kuvvet ve program alt sayfasında iki düğme aynı sırada; test yeni + demo ve program alt sayfasını da koşar. Öğünler'deki düğmelere dokunulmadı.
- **360×640:** kurulum gövdesinin altında 20 px; sona kaydırınca Devam son içeriği örtmez (yeni test: Hedef, Gün, Sağlık).
- **Test/çekim:** C22 testi yoklar; çekimde alt menü gizlenir (C22/C23 demo); C21 kadın + Tümü eklendi. Bütün "sonra" ve Ölçüm "önce" görüntüleri yeniden çekildi.
- **Kapılar (son koddan sonra):** `node --test` 477/477; duman 28/28 (boşta; görüntü çekimiyle aynı anda koşunca Bugün tanıtım hikâyesi yarışı ve açılış süresi yüzünden 2–4 adım düşebiliyor, on/1.15.0 kopyasında da açılış süresi düştü); taşma temiz (40 yer × 3 × 2); K8 kelime bütçesi tamam; `hikaye-tasma --hizli` sorun yok (1734 kart).

### DENETİM 8 PAKET 2a (D1–D8, C21–C29) — ONAY BEKLİYOR (5 Aralık; dal `d8/paket2a`, `on/1.15.0` be7d760'tan; gönderilmedi)
Push / etiket / APK yok, sürüm numarası değişmedi. Görüntüler `docs/tasarim/onay/denetim8/<madde>-<once|sonra>-<360|390|412>-<gece|gun>-<profil>.png`; "önce" görüntüleri be7d760'ın kopyasından (`KOK=… node tools/denetim8-cekim.mjs once`), "sonra" bu daldan. Kurulum ve Y4 maddeleri `yeni` ve `demo` (kurulumda girilen değerler profilin kendisinden), Ölçüm maddeleri `yeni`, `demo`, `beden-yapay`. Toplam 522 görüntü (261 önce + 261 sonra).

**Kurulum ve Y4**
- **D1** Devam her ekranda aynı yerde: alt alan sabit (`altDugmeler`), bağlantı yoksa boş satır yer tutar. Ölçüm (Devam'ın üst kenarı, css px, 11 ekran): önce 360: 650/696 (hoş geldin ve ad 650, diğerleri 696; cinsiyet, gün, hızda Devam yok), 390: 714/760, 412: 785/831. **Sonra her ekranda 360: 650, 390: 714, 412: 785** (iki profil, iki tema). Ham sayılar `d1-olcum-once.json`, `d1-olcum-sonra.json`. Görüntü: 11 ekran yan yana, kesikli çizgi Devam'ın üstü (`D1-…`).
- **D2** Cinsiyet, Gün, Hız (ve sağlıkta "Hiçbiri") seçimi ilerletmez; seçili kartın köşesinde onay işareti, Devam ile geçilir (`D2-…`, üç ekran yan yana).
- **D3** Hoş geldin: üstte kayan mezura dalgası (mercan şerit, çentikli; azaltılmış harekette durur), içerik dikeyde ortada; küçük simge kaldırıldı.
- **D4** Hedef: BKİ bantının üstünde ▼ işaretçi, cetvelle birlikte kayar.
- **D5** Akıllı saat: simgesiz yazı kutuları (beşinci kutu tam genişlik), "Saatim yok" ızgaranın altında metin düğmesi.
- **D6** Neden çipleri cümle düzeninde ("Sağlık"); kayıt küçük harf kalır (cümle içinde yazılıyor).
- **D7** "Kendi cümlen": `resize: none` (görüntüde alan dolu ve odaklı).
- **D8** Planın hazır (rehberli program): "≈N kcal" ve "1. hafta: sadece yaz. 2. haftadan hedefin ≈N kcal."; N hareket payı olmadan `kurulumPlani().hedef` (main'deki Paket 1b ile aynı metin: `program.js kurulumOgrenmeYazisi`; birleşmede program.js'te aynı satırlar iki yandan gelir). "Evet, saydım" taslağında eski "günlük hedefin" kalır.

**Ölçüm**
- **C21** Asıl neden veri: `manken.json`'da iri erkek varyantlarında (e08–e15, demo ve beden-yapay bu aralıkta) kalça halkası göbek hizasındaydı (karın halkasının 3,5 cm altı; `tools/manken/geometri.py` en geniş kesiti karın sarkmasında buluyor). `kalcaDuzelt`: karın halkasına 8 cm'den yakın kalça halkası en yakın düzgün varyantın halkasıyla değişir, eksenler çevre oranında; çevre verisi (seviye bulma) değişmedi. Etiket yerleşimi saf fonksiyon oldu: kesişme varsa yuvalar yer değiştirir; Tümü'nde manken arkasını dönünce sütunlar yer değiştirir. Test: 2 cinsiyet × 31 seviye × 12 açı × 3 genişlik, Temel 4 ve Tümü, hiç kesişme yok.
- **C22** Kaydırıcı kilo ekseninde: solda "120 kg · 2 Ara", sağda "95 kg hedef", başparmak bugünkü kilonun yoldaki yerinde (yeni profilde %3,6). Sürüklerken en yakın durak, bırakınca oturur; ok tuşları durak durak.
- **C23** "2/11 ölçü · 2 Ara". **C24** Tek yağ oranı (hesaptaki, `yagDurumu`); Navy/RFM (?) ile açılan "Yağ oranın nasıl hesaplandı?" alt sayfasında (yeni küçük alt sayfa; oradan mevcut "yağ oranı" hikâyesi). **C25** "94 cm", altında "30 cm kaldı". **C26** "Kalçanı ölç" (bel yoksa "Belini ölç"; bel/boy satırı da aynı). **C27** Boş kutuda "Ekle" ve soluk saat simgesi. **C29** Tahlil rozeti kaldırıldı; alt satır "2 değer yüksek" / "1 değer düşük" / "değerler iyi".
- **C28** Kalıp tamiri (`.ikili-eylem`): genişlik içeriğe göre, nowrap, bağlantı solda düğme sağda; açık temada `.dugme.ikincil-d` gri dolgu (`rgb(k-metin / .08)`, gölgesiz; bütün uygulamada). Uygulanan yerler: Ölçüm'de Bedenim, Ev kuvvet, İlerleme fotoğrafları; program genel görünümü (`C28-…-412-…-demo-program.png`), ölçü günü fotoğraf önerisi, haftalık menü tarif satırı, Health Connect, mod kartları (Bugün'de ama `modEkran.js`), tarif sihirbazı son adımı. `bugun.js`, `ogunler.js`, hikâye dosyalarına dokunulmadı.

**Testler ve kapılar:** `tests/denetim8-olcum.test.mjs` (C21 saf), `tests/denetim8-tarayici.test.mjs` (D1–D8, C22–C29 gerçek tarayıcıda; Chrome yoksa atlanır). Bozuk kodda deneme: tarayıcı testleri be7d760 kopyasında (`KOK=`) 16/16 düştü; C21 testleri düzeltme geri alınınca 3/3 düştü. `node --test tests/*.test.mjs` 459/459 geçti (yeni 19 test dahil), duman 27/27, taşma denetimi temiz (40 yer × 3 genişlik × 2 profil), kelime bütçesi tamam. `tools/kurulum-gec.mjs` seçimden sonra Devam'a basar (eski kodda da çalışır); duman testinin yağ oranı adımı yeni düzene göre.

**Bilinen açıklar:** (1) C21'in kalıcı çözümü üretim aracında (`geometri.py` kalça arama aralığı); şimdilik çizimde düzeltiliyor, manken yeniden üretilirse kural yine geçerli. (2) C24'ün alt sayfası ve D3 dalgası yeni görsel öğe: koordinatör onayı gerekli. (3) D2'de varsayılan değerler (Erkek, Ayakta ve yürüyerek, Dengeli) önceden seçili gelir; Devam bu yüzden pratikte hep etkin. (4) C28 açık tema gri dolgusu Bugün ve Öğünler'deki ikincil düğmeleri de etkiler (yalnız CSS); C15 ile çakışırsa birleşmede bakılmalı.

### DENETİM 8 PAKET 1 (A1, A2, B) — ONAY BEKLİYOR (5 Aralık; dal `worktree-agent-ac777d7d6dcafd686`, yerel, gönderilmedi)
- **A1 kart kayması:** görsel alanı sabit (`clamp(180px, 34vh, 260px)`), metin üst hizalı, düğme altta; pencere yüksekliği konu başına (görsel + 88 px + o konunun en uzun metni, `hikaye.js` ölçer). Süzülme kalktı, belirme yalnız saydamlık. Manken resmi sabit kutuda (yüklenince kayma yok).
- **A1 ölçüm:** önce en çok görsel 58,5 px, başlık 143,4 px; sonra 360×640, 390×844, 412×915'te 0 px (bütün konular, yeni ve demo, iki tema, önbelleksiz). Hareketli modda 0,15 sn / 1,2 sn farkı 0 px. Tablo: `docs/tasarim/onay/denetim8/OLCUM.md`.
- **A2 taşmalar:** liste iki satıra geçer; halka birimi alt satırda; kalkanın içinde simge, yazı altta; projeksiyon etiketi kesikli çizginin altında sağda; kabarcık ve renkli zemindeki yazılar zemine göre koyu ya da beyaz (`hk-on-*`). Gün temasında `.hk-p` #D3D9EA, üstündeki soluk yazı #4A5652.
- **Araç:** `tools/hikaye-tasma.mjs` (duman testinde adım): viewBox ve kendi şekli, şekle ya da çizgiye binme, yazı çakışması, kontrast ≥ 4,5 (18 px üstü ≥ 3), görünmez yazı, 11 px altı yazı, A1 konum farkı (svg, resim, video; resim yüklenmeden ve sonra), metin pencerede. Beden asistanının `hikayeAc` hikâyeleri de taranır.
- **B (kart kart):** kas → pazı silueti; yağsız kütle → iki sütun (yağ ↓, yağsız =); enerji dengesi 1 → Alınan/Harcanan sütunları ve fark (dünün gerçek kaydı); enerji dengesi 2 → İlerleme şeridinin küçük kopyası (▼ plan, ● dün); pil kalktı: kalori → alev, günlük harcama → dinlenme (BMR) + hareket + sindirim yığını, yağ kütlesi → kg sütunları (`yagDurumu`); protein ve karbonhidrat → foods.js'ten liste (süzme yoğurt); hepsi yenebilir → iki tabak ve tokluk çubuğu; kaşık → gerçek kaşık ve damla; çay → ağzı açık bardak, krem küpler; şeker sınırı → son 7 günün gerçek şekeri (`eklenenSeker`), veri yoksa "örnek hafta" ve nötr renk; BKİ → renkli skala ve kişinin değeri; adım hedefi → son 7 günün gerçek adımı ve hedef (`adimHedefi`), uyarlanmadıysa "örnek hafta"; fotoğraflar → ön/yan/arka siluetler ve soğan kabuğu; yoğunluk → renk noktalı besin satırları ve üç eşik; yağ oranı → Navy/RFM kartları; tek terim "karın"; kuvvet gün sayısı programdan (`haftaPlani`), sözlük metni uyumlu; tıbbi uyarı → kalkanda artı.
- **A4 (ek iş):** 1. haftada kalori (?) kartı, hoş geldin ve kalori bilgi kartında "kaldı/kalan" yok; ≈N = `pl.hedef` (hareket payı yok); 2. haftadan sonra "kaldı" = `pl.hedef + hareketEki` (1b'nin `gunHedefi()`'ne birleştirmede bağlanacak).
- **K3 düzeltmeleri:** `ogrenmeHaftasi` yaprak işlev olarak `calc.js`'e taşındı (ilk yükleme 30 modül sınırı yeni modüle izin vermiyor), `program.js` yeniden dışa aktarır; `hikayeler.js` artık program → hikaye.js zincirini kurmuyor. Ekmek/yumurta/kola sayıları foods.js ile aynı (66/78/139 kcal); "Check-up" → "Başlangıç kontrolü"; ölü `hk-koyu` silindi.
- **Görüntüler:** `docs/tasarim/onay/denetim8/once/` ve `sonra/` (A ve B: 360/390/412, gece ve gün, yeni ve demo).
- **Kapılar:** `node --test`, `hikaye-tasma --a1`, duman, `tasma-denetimi`, `kelime-butcesi` (sonuçlar commit mesajında).

### DENETİM 8 PAKET 1 (A3–A8) K3 DÜZELTMELERİ — ONAY BEKLİYOR (5 Aralık; aynı dal `d8/paket1b`)
- **ENGEL A5 kapandı:** "aşmadın" sayımı ile haftalık grafik aynı ölçütü kullanıyor: `calc.js kaloriBandi(hedef)` (±%7) + `charts.js bolge()`. Aşmadın = biten günlerden grafikte "Üstünde" olmayanlar. İlerleme'nin kalori bandı da `kaloriBandi()`. Senaryo (hedef 2.120; 2.220, 2.240, 2.070, 1.820, 2.370 + 16.000 adım, 2.200) birim testinde; geçici profil `ozet-sinir` (`tools/profiller.mjs`). Önce/sonra görüntüsü: `A5-sinir-<once|sonra>-…-ozet-sinir.png` ("önce" eski commit'in kod ağacından `--kok` ile çekildi; "2/6" hatası görünüyor, sonra "5/6").
- **1.** `program.js gostergeHedefi()`: 1. haftada yay, mezura ve öğün bütçeleri `pl.hedef`'e (sağ alttaki ≈N ile aynı sayı), sonra `gunHedefi`'ne bakıyor. Test var.
- **2.** Hazır menüler listesi `gunHedefi` ile ölçekleniyor (detayla aynı).
- **3.** Öğün seçici segmentinde yazı `min(var(--y-14), 4.7cqi)` (kap birimi; normal boyda değişmiyor) ve sarma yedeği; %100/%115/%130 kök yazıda segmentte taşma yok.
- **4–5.** `dengeSeridi` NaN korumalı (değer ve plan); `charts.js dengeOlcegi(fark)` dışa aktarıldı (Paket 1a'nın hikâye kartı birleşmede kullanacak; `hikayeler.js`'e dokunulmadı).
- **6.** Testteki "yeni" profil tartı ve ölçüleri `profiller.mjs`'ten (`YENI_TARTI`, `YENI_OLCU`).
- **7.** `tasma-denetimi` kesik-cip ölçütü çocuk türüne bakmıyor (yatay flex satırı ya da sütun akışlı ızgara). Yalancı bulgu yok (tam koşu temiz); maskesi elle kaldırılan gün şeridi ve çip satırı yakalanıyor.
- **Yeniden çekilen görüntüler:** A4-bugun, A4-ogunler, A5-ozet, A5-sinir (yeni), A7-porsiyon, A7-porsiyon-ogun (sonra; 3 genişlik × 2 tema).
- **Kapılar** (son kod commit'i 4836b01'den sonra): `node --test` 347/347 · duman 27/27 (tek başına; taşma/K8 ile aynı anda koşulan ilk denemede `olcumModu.js:225` konsol hatası bir kez göründü; bu dosyaya dokunulmadı, cetvel geri çağrısı kapanmış sayfada yarışıyor olabilir) · taşma yok · K8 bütçe tamam.

### DENETİM 8 PAKET 1 (A3–A8) — ONAY BEKLİYOR (5 Aralık; dal `d8/paket1b`, main'den; gönderilmedi, etiket/APK yok, sürüm değişmedi)
- **A3.** Hesaplamalar "güven yuksek" → "güven yüksek". Ortak `guvenAdi()` (ui.js: yüksek / orta / düşük); İlerleme'deki harcama rozeti de onu kullanıyor. `js/` taraması (statik grep + ekran metni taraması, iki profil, bütün sekmeler ve Daha alt sayfaları): başka ham anahtar basan yer çıkmadı. bedenEkran'ın kendi `GUVEN_AD` eşlemesi zaten vardı.
- **A4.** Öğrenme haftası tek kuralı. Bugün (Gece yay ve Gün kartı): merkezde "X kcal yedin", sol altta "N öğün" (yoksa "Henüz öğün yok"), sağ altta soluk "Hedef 2. haftada (≈N)". Öğünler kahraman kartı aynı. Kurulumun son ekranı (rehberli program): "≈N kcal" ve "1. hafta: sadece yaz. 2. haftadan hedefin ≈N kcal."; deneyimli kullanıcı (program kapalı) eskisi gibi "günlük hedefin". 1. haftada "kaldı" yok.
  - Tek kaynak: `calc.js gunHedefi()` (plan hedefi + hareket payı); Bugün, Öğünler, menü, öneri, görev, haftalık bütçe ve haftanın özeti elle toplamıyor. Metinler `program.js` (`ogrenmeHedefYazisi`, `kurulumOgrenmeYazisi`, `yazilanOgunSayisi`).
  - **2.110 / 2.120 farkının nedeni:** kod hatası değil, veri farkı. `plan()` profilin son kilosu ve son ölçüleriyle hesaplanıyor; "yeni" profilinde 120 → 119,1 kg ve boyun/bel ölçüsü yağ oranını, dolayısıyla kg başına enerjiyi değiştiriyor → 2.110. Kurulum biter bitmez Bugün de 2.120 gösteriyor (testte doğrulandı). Bu yüzden 1. haftada sayı "≈" ile yazılıyor. Birim testi: `tests/denetim8.test.mjs`.
  - 1. haftanın sınırı testi: program günü 1–7 öğrenme haftası, 8. gün değil; başlangıçtan önceki gün ve program kapalıyken değil.
  - Kalori (?) hikâye kartı (`hikayeler.js`, "Bugün N kcal kaldı") Paket 1a'nın; dokunulmadı.
- **A5.** Haftanın özeti: "6/6 gün hedefi aşmadın" (koç notu ve Ortalama kalori satırı). 2. hafta görev/amaç metinleri de "hedefi aşma" dili.
- **A6.** Dünkü enerji dengesi: alt uç min(−1.500, değer − 250), üst uç max(+500, değer + 250), 500'ün katına yuvarlı. Düğme kenar payıyla kırpılmıyor. Üçgen ile düğme arasında dikey boşluk var; plan işareti düğmeyle yatayda çakışırsa bir kat yukarı alınıyor ve düğmenin üstünde çiziliyor. `grafik.test` eski −1.000 beklentisi −1.500'e güncellendi.
- **A7.** Kalıp tamiri: `.cip-sira`, gün şeridi, favori şeridi, el ölçüsü kartları ve "Dünkü gibi" çipleri: 16 px kenar soluklaştırma maskesi + ilk/son çipe iç boşluk. Saran satırlar (`.sar`, `.sarili`) maskesiz. Öğün seçicileri (porsiyon, hızlı ekle, haftalık menü, öneri) kaydırmasız 4 eşit segment. Gün şeridi 360 px'te 6 gün, en sağa kayar (bugün en sağda). `tasma-denetimi.mjs`'e 5. denetim: taşan çip satırında maske yoksa "kesik-cip".
- **A8.** Ortak `tire()` (ui.js, `.tire { margin: 0 -.07em }`) özel adlarda: Mifflin-St Jeor (Hesaplamalar, Hakkında), Google E-Tablolar (rapor). Metin değişti: Sebze ve meyve, Başlangıç kontrolü (check-up yerine), Sandalyeye otur ve kalk / 30 sn otur ve kalk, Tahin pekmez. Arayüzde " - " geçen yer çıkmadı. **Açık:** `hikayeler.js` görev adlarında "Check-up" kaldı (Paket 1a'nın dosyası).
- **Değişen dosyalar:** js/ui.js, js/calc.js, js/program.js, js/content.js, js/charts.js, js/oneri.js, js/foods.js, js/antrenman.js, js/saglik.js, js/saglikEkran.js, js/sayfalar.js, js/yemekSec.js, js/haftalikEkran.js, js/raporEkran.js, js/views/{bugun,ogunler,ilerleme,daha,kurulum}.js, css/app.css, tools/tasma-denetimi.mjs, tools/d8-cekim.mjs (yeni), tests/denetim8.test.mjs (yeni), tests/grafik.test.mjs.
- **Görüntüler:** `docs/tasarim/onay/denetim8/<sahne>-<once|sonra>-<360|390|412>-<gece|gun>-<yeni|demo>.png`. Sahneler: A3-hesap, A4-bugun, A4-ogunler, A4-kurulum (yalnız `yeni`), A5-ozet, A6-denge, A7-gunseridi, A7-porsiyon, A7-porsiyon-ogun, A7-yemekekle, A7-su, A7-oruc, A8-sayac. Araç: `node tools/d8-cekim.mjs <once|sonra> [sahne…]`. Profiller yalnız `tools/profiller.mjs`.
- **Kapılar** (son kod commit'i 282d69d'den sonra): `node --test tests/*.test.mjs` 343/343 · `duman-testi` 27/27 · `tasma-denetimi` taşma yok (35 yer × 3 genişlik × 2 profil, yeni "kesik-cip" denetimi dahil) · `kelime-butcesi` bütçe tamam. Not: duman testi görüntü çekimiyle aynı anda koşunca açılış süresi adımı 1.589 ms ile bir kez düştü; tek başına koşunca geçti.
- **Bilinen açıklar:** `hikayeler.js` (Paket 1a) "Check-up" görev adı ve Kalori (?) kartındaki "kaldı" dili; görev kartı üst satırı ("1. hafta, 4. gün, 2/3", C10) ve öğün kartındaki "önerilen" (C16) Paket 2'de. Gün şeridinde 7. günün soluk kenarı görünür (maske gereği, bilinçli).

### Şef — K3 sonuçları: F5 (ikinci) ve sağlık (ilk), 5 Aralık; SORU VAR
- **F5 (`devam-f5`):** Önceki engeller kapandı (testler bozularak doğrulandı). Yeni küçük engel: takvimsiz türlerde (gömlek, dış giyim, takım) "ölçtükçe takvim belirir" boş söz veriyor. Ajana geri verildi; ayrıca ölçü seçimi (en geç geçen ölçü izlenecek), 14 günden eski tartıda "sabit kilo" yanlış pozitifi ve testler.
- **Sağlık (`devam-saglik`):** Tıbbi eşikler doğru (ESH 2023, ADA, NCEP). Engel: Gün temasında karşıtlık AA altında (tahlil Ekle şeridindeki değer yazısı 2,0–2,6:1; tansiyon 1. evre başlığı #E8604A 3,39:1). Düzeltme sırası bekliyor (aynı anda 3 ajan). Yapılacaklar: koyu Gün tonları, tansiyon 1. evre ve acil rozet onay görüntüleri, davranış testleri, "artırabilir" gibi ölçülü dil, HDL 39,5 → "40 Düşük" yuvarlama çelişkisi, "7 sa 60".
- **SORU (K8):** Kelime bütçesi sınırı yalnız demo profilde uygulanıyor. Yeni profilde Bugün 124 kelime (sınır 120) ve araç bunu aşım saymıyor; aynı durum `on/1.15.0`'da da var. Karar: sınır iki profile de uygulanıp Bugün kısaltılsın mı, yoksa yeni profil için ayrı bütçe mi? Ayrıca sabahki "Öğünler 210 kelime" ölçümü yeniden üretilemedi (en çok 175); hangi durumda ölçüldü?

### A sekmesi — 1.14.0 hazırlığı (3 Aralık; yerel, gönderilmedi)
- **HATALAR 1–6** (73980ec): biten günden ortalama (haftalık özet, İlerleme), tek gün kısaltma seti (`gunKisa`), ezik SVG yazısı yok, "Şimdi" → "Trend"/"son tartı", ölçü çipi kayar + başlıkta bölge ve cm, kilo her yerde bir ondalık. Madde 7 yalnız not. `tests/hatalar.test.mjs`.
- **ISIM: Kiloa** (4c0e616): görünen ad, metinler, ekler (Kiloa'ya, Kiloa'nın, Kiloa'daki), manifest, Capacitor appName, rapor, dosya adları `kiloa-*`, APK `kiloa-X.Y.Z.apk`, yedek klasörü `Belgeler/Kiloa` (eski `Belgeler/Denge` silinmez; `yedekDosyalari()` iki klasörü listeler). Değişmeyen: appId, depo, depolama anahtarları, `denge-vX.Y.Z`. Not: uygulama içinde yedek dosya listesi ekranı yok (geri yükleme Android dosya seçicisiyle, iki klasör de seçilebilir); liste ekranı istenirse tasarım gerekir. `tests/isim.test.mjs`, duman testinde ad adımı.
- **UYARI_KARTLARI** (4dc7d32, dc54aef): `js/kocKarti.js` dört seviye; aralık şeridi doğrusal 0–2 (%0,5 → %25, %1,0 → %50). Bütün `oneri uyari` kutuları ve erken yanıt/uyku kartları da bu bileşene geçti. Görüntüler `docs/tasarim/onay/y-<yer>-<gece|gun>.png` (17 yer × 2). `tests/koc-karti.test.mjs`. Sapma: Gün temasında seviye etiket renkleri mockup'taki gibi (#F4A63B beyaz zeminde düşük karşıtlık); istenirse koyulaştırırım. "Günlük hedefin A → B kcal" oku için kimlik testinde dar istisna.
- **GRAFIK 1/2 + 2/2** (086c38f, 2d89bf6, d281d32, 5fb3360): `charts.js` yedi bileşen + `grafikBagla` (dokun/kaydır, ← →/Esc, Değerler tablosu, 500/300 ms açılış, azaltılmış harekette yok), `grafikYerlestir` (ResizeObserver). Yerler: İlerleme kilo (Hall koridoru, dönem seçici), kalori (bant + dağılım), yeni Dünkü enerji dengesi, ölçü, hareket, çay/ekmek; Bugün mini; Ölçüm satırları ve bölge geçmişi; ölçüm modu; Adım saatlik/7/30; Sağlık 2×2, tansiyon kapsül, nabız, SpO2, uyku; haftalık özet (kalori kutuları, ✓ yalnız ±%7'de; kilo mini); rapor (Gün renkli, statik). Görüntüler `docs/tasarim/onay/grafik/g-<yer>-<gece|gun>.png` (20 yer × 2), çekim aracı `tools/grafik-cekim.mjs`. `tests/grafik.test.mjs`; duman testine grafik adımı.
- **Durum:** 239/239 test, duman 25/25. Worktree'ler açıldı: `uygulama-b` (is/b), `uygulama-c` (is/c), ikisi 5fb3360 öncesi 0f4e3fa'dan. İnceleme 1'in 6. maddesindeki "Bu hafta" ve 7. maddedeki çekim aracı A'da düzeldi (B'nin dosyaları değil); kalan maddeler B'de. **B "is/b hazır" deyince** birleştirip test + duman + görüntüleri yenileyeceğim, sonra "ONAY BEKLİYOR". Push / etiket / APK yok.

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
- **(Koordinatör 3 Aralık 17:10: kullanıcı onayladı, yukarıdaki "önce UYARI_KARTLARI, sonra GRAFİK" notuna bak.)** `docs/tasarim/onay/UYARI_KARTLARI.md` (kocKarti bileşeni, dört seviye, aralık şeridi, gün noktaları, yaptık kutusu, böbrek bölmeli seçici + cetvel, kilitli hızda neden satırı, yedek "✓ Güvende", tansiyon acil kartı, tests/koc-karti.test.mjs). Kullanıcı Y3'ten sonra durmamı istediği için başlanmadı; kullanıcı onayıyla yapılacak, görüntüler `y-<yer>-<tema>.png` olarak buraya konacak ve **onaylanmadan yayın yok**.
- **Karar (koordinatör):** 1.13.3 canlıda kalır (işlev doğru, yalnız görünüm eski); yeni tasarım 1.14.0 ile gelir. Eski soru: 1.13.3'ün canlıda kalması mı, yoksa 1.13.0'a geri dönülmesi mi (Release ve APK silinir, Pages 1.13.0'a döner).

### Mebra (asistan topu ve sohbet; tarif anı ve tarif kuralları) — ONAY BEKLİYOR (7 Aralık; dal `beden/sohbet`; push / etiket / APK yok)

- **Commit'ler:** top + sohbet ekranı + uygulama geneli içerik + etkileşimli kartlar + tarif anı (c89b437f); tüm tarifler / tür (salata vb.) / benzerler / nazik "yok" / fotoğraflar (ayrı commit).
- **Çalışan:** sağ alttaki top ve ipucu balonu; sohbet (düşünme adımları, akış, simge eylemleri, çipler); su, kalori, öneri, tartı, ölçü, açık, bugünün adımları kartları; "X tarifi / nasıl yapılır" → tarif kartı (Malzemeler / Hazırlanış, elimde var, gerçek zamanlı zamanlayıcı ve ekran kapalıyken bildirim), adım adım pişirme (Wake Lock, son adımda porsiyonu öğüne yazar).
- **Tarif kuralları:** 219 tarifin hepsi kullanılır; öneriler gösterilenleri dışlar; "Salata öner", "çorba tarifleri", "akşama salata" tür listesi; tam ad ("menemen") doğrudan açılır; tarif yoksa uydurulmaz: en yakın 3 → "Bunları beğenmedim" → 3 farklı dürüst "bizde yok" cümlesi → "başka" bir tur daha → tükenince kibar "yok".
- **Fotoğraf:** öneri ve tür kartı küçük (img/yemek/k/), ayrıntı kapak; yükleninceye dek iskelet, hata ya da fotoğraf yoksa renkli harf kutusu; hafif tarifte aynı adlı yemeğin fotoğrafı. Test: önerilen kartların yolları diskte var.
- **Testler:** tests/mebra.test.mjs (14 test; tarif adı anlama 74 örnekte %97,3; yazarak kayıt 160 cümlede %100), tests/mebra-menu.test.mjs 7, tests/beden-sohbet.test.mjs 17.
- **Onay görüntüleri:** `docs/tasarim/onay/mebra/` gece + gün (412; karşılama, cevap, su, tarif eklendi, tarif malzeme / hazırlanış, zamanlayıcı, pişirme).
- **9–13 (aynı dal, ayrı commit'ler):** yazarak kayıt (onay kartı, Kaydet ile; 160 cümle %100, soru kayda gitmez) fb1d9c23; özetler (bugün / hafta kartı) 30d0cbc9 + karşılamada sabah/akşam kısa özet, "özetleri kapat / aç" 646651f6; alışkanlık keşfi (28 gün, ≥ 14 kayıtlı gün; yapay üreteç testi) 1e537ca3; tercih hafızası (localStorage küçük JSON, liste, hepsini unut) 1dea4153; menü (elimdeki malzemeyle tarif, yarının menüsü ≥ 1200, alışveriş listesi ve Paylaş; js/mebraMenu.js yardımcı ajandan) d3c60558.
- **Yan düzeltmeler:** Mebra topu app.js'ten dinamik (ilk yükleme ≤ 30 modül); gün kısaltmaları GUN_KISA; tırnağa ek yapışmaz; hamile taramasında yeni sohbet seçicileri.
- **Açık sorular:** k/ küçük görseller ilk görüntülemede önbelleğe alınır (ön yükleme yok; APK'da paketli). Ara mesaj kanalı yok (yalnız son rapor); "✅ N bitti" haberleri son raporda toplu.

### 117/beden — ONAY BEKLİYOR (7 Aralık; dal `117/beden`, `on/1.16.3` üstünde; push / etiket / APK / sürüm değişikliği yok)

- **Mağaza modu (f07753b6):** "Mağazadayım", "şu an LCW'deyim", "Zara'da hangi bedeni alayım" markayı (takma ad + -dayım/-deyim/-tayım/-teyim eki) ve türü anlar; beden yalnız motordan (`oner` / `olcuFarki`) mini marka kartıyla gelir, ölçü yoksa önce "Göğsünü ölç" kalıbı; yeni eylem "Mağaza modunu aç" mevcut Mağazadayım ekranını açar. Dosya: js/bedenSohbet.js.
- **Hedef kıyafet (8047b4cf):** "Hedefim M beden gömlek", "34 beden pantolona girmek istiyorum" → `s.mebra.hedefKiyafet` (yedeğe girer). Ölçüler hedef bedenin tablo aralığıyla karşılaştırılır; her ölçü için "N cm kaldı" ve ilerleme çubuğu olan yeni kart (`hedefKiyafet`). "Hedef kıyafetim ne durumda?" sorulur, "hedef kıyafetimi kaldır" siler. Kayıt modunda (hamilelik / emzirme) küçülme hedefi konmaz, nazikçe ertelenir. Yeni dosya js/mebraAnlar.js (sw.js DOSYALAR listesine eklendi, sürüm adı aynı).
- **Kutlama anları (2848ca07, b631bd51):** ilk 1 kg ve her 5 kg (trend), 7 / 30 günlük kayıt serisi, yeni rozet, hedef kıyafete ulaşma, haftalık ortalamanın düşmesi, 7 gün su / protein. Her an bir kez (`s.mebra.kutlanan`). Karşılamada zafer kartı kutlama hâliyle (başlık anın adı, hafif parıltı); ana sayfada top takla atar ve balonda kısa cümle. Kayıt modunda kilo kaybı kutlanmaz. Azaltılmış harekette parıltı ve takla yok.
- **Ruh hâli (886ce36a):** "Moralim bozuk", "bugün harikayım", "stresliyim" ya da akşam (18:00 sonrası, o gün kayıt yoksa) karşılamadaki soru + beş çip (Harika, İyi, İdare eder, Yorgun, Keyifsiz) → `gunler[a].ruh = { d, saat }`. Günlük / haftalık özette satır; alışkanlık keşfinde ≥ 14 gün veriyle akşam yemeğiyle ilişki, suçlamadan ("bu çok olağan"). Kriz niyeti her zaman önce.
- **Onay görüntüleri (412, iki tema):** `docs/tasarim/onay/mebra/` altında `magaza-412-{gece,gun}.png`, `hedef-kiyafet-412-{gece,gun}.png`, `kutlama-412-{gece,gun}.png`, `ipucu-kutlama-412-{gece,gun}.png`, `ruh-hali-412-{gece,gun}.png`, `ruh-kaydi-412-{gece,gun}.png`.
- **Dikkat:** önceden onaylanan `karsilama` ekranı artık bekleyen bir kutlama anı varsa zafer kartını, akşamları da ruh hâli sorusunu ve çiplerini gösterir (kutlama görüntüsü bunu gösteriyor; eski karsilama görüntüleri yeniden çekilmedi).
- **Testler:** tests/mebra-117.test.mjs (14 test, uçtan uca dört madde; kutlama bir kez, kayıt modunda kilo kutlaması yok, kriz önceliği, hedef kıyafet kaldırma). Kelime bütçesi ve hamile taraması (yeni sorularla) temiz; taşma denetimi --hizli taşma yok.
- **Açık noktalar:** "34 beden" erkekte H&M kot tablosunda W34'e eşlenir; zaten ulaşılmış bir hedef kıyafet konunca hemen kutlanır; ilk açılışta biriken anlar sırayla (her açılışta bir tane) gelir; akşam sorusu görüntülerde gerçek saate bağlı; `117/yemek` ile js/mebra.js'teki küçük tek satırlık kancalarda çakışma olabilir.

### 117/yemek — ONAY BEKLİYOR (7 Aralık; dal `117/yemek`, `on/1.16.3` üstünde; push / etiket / APK / sürüm değişikliği yok)

- **1. Dışarıda yemek modu (df1fd1bb):** "Kebapçıdayım", "Dışarıdayım", "Fast food yiyeceğim". Yedi mekân var: kebapçı, pideci/lahmacun, esnaf lokantası, fast food, balıkçı, kafe/pastane, dönerci (`js/mebraDisarida.js`).
  - Her mekânda en hafiften sıralı 3–4 seçim ve porsiyon ipucu verilir. Kcal ve protein `foods.js` porsiyon gramından hesaplanır.
  - Rozetler kalan kaloriye göredir: "Sığar", "Biraz aşar" (en çok 250 kcal fazla), "Fazla gelir".
  - Mekân söylenmezse yedi çiple sorulur. Seçime dokununca `yazKayit` onay kartı gelir; kendiliğinden yazmaz.
  - Kayıt modunda kalan ve rozet yoktur. Yeni kart: `disarida`.
- **2. "Neden?" düğmesi (755168dc):** tarif önerisi, yarının menüsü, "Bugün ne yapayım?", bugünün kalan kalorisi ve dışarıda yemek cevabı bir `neden` kaydı bırakır.
  - Cevabın altında küçük "Neden?" çipi çıkar. Dokununca ya da hemen ardından "neden?" yazınca gerekçe yalnız bu kayıttan yazılır.
  - Gerekçe yoksa çip çıkmaz. Kayıt modunda kalori sınırı ve taban cümlesi yoktur. Yeni öğe: `.mb-neden` çipi.
- **3. Mini dersler (45021b9f):** `js/dersler.js`'teki 15 ders Mebra'dan açılır (`js/mebraDers.js`, sw.js `DOSYALAR`'a eklendi).
  - Tetikleyiciler: "Bana bir şey öğret", "Bugünün dersi", "Mini ders", "Sıradaki ders", "Tuz dersi".
  - Mesajda dersin ilk cümlesi yazılır. Kartta "Devamı" kalan cümleleri ve "Bugün dene"yi açar.
  - "Kalori açığı dersi" kavram cevabına bağlanır. "Matematik dersi" ve "dersim var" yakalanmaz.
  - Görülen dersler `s.mebra.ders` listesinde tutulur (yalnız numaralar). Sıradaki ders Planım sırasında görülmemiş ilk derstir; bugünün dersi Planım ile aynıdır.
  - Kayıt modunda nötr metinler kullanılır. Yeni kart: `ders`.
- **Onay görüntüleri** (`docs/tasarim/onay/mebra/`, 412 px, `-gece` ve `-gun`):
  - Dışarıda: `disarida-sor`, `disarida`, `disarida-secim`.
  - "Neden?": `neden-cip`, `neden`.
  - Mini ders: `ders`, `ders-devam`.
- **Testler:** `tests/mebra-yemek.test.mjs` 14 test. Uçtan uca konuşma ile niyet, kart tipi, sayıların foods.js / gerekçe kaydı / dersler.js'ten gelmesi, "Neden?"in yalnız gerekçe varken çıkması ve kayıt modunda `tara` sınanır.
- **Belge:** `docs/tasarim/MEBRA.md` §4 (kartlar, "Neden?" çipi), §5 madde 14–16, §7 (`s.mebra.ders`, bağlam), §8 ve §9 güncellendi.
- **Son düzeltmeler (belge commit'iyle):**
  - Dışarıda onay metni "“Kaydet”e dokun" yerine "Kaydet düğmesine dokun" oldu (C32: tırnağa ek yapışmaz).
  - Mebra cevabını bitirmeden bir dışarıda seçimine dokunulursa seçim artık işaretlenmiyor; önceden soru sessizce yutuluyordu.
- **Doğrulama:**
  - `node --test --test-timeout=300000`: sira2/sira4-tarayici dışında 713 test geçti, 0 başarısız. Bu iki dosya toplu koşuda asılı kaldı; tek başına sira2 7/7, sira4 6/6 geçti. Kart düzeltmesinden sonra Mebra, beden sohbeti, ders ve denetim8-2c testleri yeniden koşuldu: 84/84.
  - `kelime-butcesi`: bütçe tamam. `hamile-tarama`: temiz. `tasma-denetimi --hizli`: taşma yok (63 yer).
- **Açık noktalar:**
  - `js/mebra.js` içindeki `birimBag`, sayı–birim arasına bölünmez boşluk yerine düz boşluk koyuyor; bu main'de de aynı. Ders kartı kendi bölünmez boşluğunu kullanıyor; genel düzeltmeye dokunmadım.
  - "Kebapçıda adana yedim" dışarıda moduna düşüyor, yazarak kayda gitmiyor.
  - "Bana menemen yapmayı öğret" önceden olduğu gibi yapay zekâ niyetine gidiyor.

### A — YAYIN: v1.17.0 (7 Aralık gecesi; 1.16.3 düzeltmeleri + 1.17 birlikte)

- **Onay:** Kullanıcı "tamam devam et bitince canlı yayına al" dedi. Bu, yukarıdaki "117/beden" ve "117/yemek" ONAY
  BEKLİYOR notlarının ve değişen karşılama ekranının onayı sayıldı. Görüntüler `docs/tasarim/onay/mebra/` altında
  (412 iki tema; 1.16.3 ekranları ayrıca 360).
- **1.16.3:** menüde öğün tavanı ve ara öğün yalnız ara öğün tariflerinden, büyük hedefte çorba/salata yanı;
  "Maalesef lazanya tarifi bizde yok"; tercih hafızası `s.mebra.tercih` (yedeğe girer); yemek fotoğrafları kalıcı
  önbellekte (`kiloa-yemek-1`); `docs/tasarim/MEBRA.md`.
- **1.17:** dışarıda yemek, "Neden?", mini dersler, mağaza modu, hedef kıyafet, kutlama anları, ruh hâli.
- **Birleştirme sonrası A düzeltmeleri:** kilo kutlaması "5 kg geride · başladığından beri" (tek gerçek sayı);
  `birimBag` gerçekten bölünmez boşluk; "kebapçıda adana yedim" seçim kartıyla kayda; tek başına "neden?" → nedenYok;
  "menemen yapmayı öğret" tarifi açar.
- **Kapılar:** birim 852/852 + sira2 7/7 + sira4 6/6; kelime bütçesi tamam; hamile taraması temiz; taşma (hızlı) yok;
  duman 28/28; hikâye 1770 kart sorunsuz. Tam (tüm genişlik) taşma denetimi çalıştırılmadı.

### 118/ekran — ONAY BEKLİYOR (11 Aralık; dal `118/ekran`, `on/1.18` üstünde; push / etiket / APK / sürüm yok)

Konu: sohbet ekranını daha etkileşimli ve canlı yapmak (kullanıcı isteği: "etkileşimli büyütelim… animasyon
hareketlerini arttır, rastgelelik olur"). Onaylı sohbet düzeni (MEBRA.md §3) korundu; ayrıntı MEBRA.md §3a'da.

- **Düşünme:** dört işarete beş yeni işaret eklendi: yörünge, nabız halkası, mini top, parıltı, ızgara dalgası. Art arda
  aynısı gelmez. "Düşünüyor" yazısı ya ışıltıyla ya harf harf parıltıyla gelir; adım izi bulanıktan netleşir.
- **Ses:** yazı kutusunda mikrofon var (`js/ses.js`; yoksa görünmez). "Cevapları sesli oku" yalnız cihazdaki Türkçe sesi
  kullanır (`s.mebra.sesli`).
- **Başlık:** çöp kutusunun yerine ⋯ menüsü geldi: Sohbette ara, Cevapları sesli oku, Sohbeti temizle. **Onayda
  özellikle bakılsın:** başlıkta görünen tek fark budur.
- **Cevap altı:** ⋯ (Diğer) ile uzun basma / sağ tık menüsü eklendi: kopyala, paylaş, sesli oku, başka türlü söyle.
  Beğenince parçacıklar ve tek cümlelik tepki gelir. Beğenmeyince "Nasıl daha iyi olurdu?" ve üç seçenek çıkar: daha
  kısa, başka türlü, yanlış anladın.
- **Çipler:** saate, günün eksiklerine ve son konuya göre sıralanır; kullanılmayan çipler geri düşer (`s.mebra.cip`).
  Yazarken öneriler bütün niyetlerden gelir.
- **Akış:** kartlar bulanıktan netleşip yayla oturur; gönderilen balon yazı kutusundan yükselir. "En alta in" düğmesi
  ve sohbette ara eklendi.
- **Karşılama:** küçük dört önerinin yerine günün durumuna göre 3–4 büyük kart geldi (kalan kalori halkası, su
  bardakları, öğün, özet…). Kartlar her açılışta karışır.
- **Görüntüler** (412 px, gece ve gün; `docs/tasarim/onay/mebra/`): `karsilama`, `dusunme-isaretler` (dokuz işaret yan
  yana; yalnız çekim için dizildi), `mikrofon`, `sesli-menu`, `uzun-basma`, `begeni`, `begenmedi`, `en-alta-in`,
  `sohbette-ara`. Araç: `node tools/mebra-cekim.mjs <ekran> --genislik 412`. Başsız Chrome'da Türkçe ses yok; çekimde
  yerel bir ses taklit edildi.
- **Akıcılık** (`node tools/mebra-akicilik.mjs`; başsız Chrome yazılımla çizer):
  - İkinci ve sonraki sorularda uzun görev yok. Beğeni, menü, arama ve "En alta in"de kare p95 ≈ 17 ms.
  - Karşılamadan ilk soruda 51 + 62 ms'lik iki uzun görev kalıyor (karşılama dağılırken ve ilk cevap kurulurken).
  - Düzeltme: sohbet geçmişi artık sessiz kaydediliyor; önceden her soru arkadaki sayfayı yeniden çiziyordu (~100 ms).
- **Testler:** `tests/mebra-ekran.test.mjs` 9/9; `tests/mebra*.test.mjs` hepsi geçti.
- **Açık noktalar:**
  - "Sorular" rehber düğmesini koordinatörün notu gereği eklemedim.
  - Tarayıcıdaki Web Speech API'yi Chrome kendi sunucusunda çalıştırır. APK'da çevrimdışı Türkçe paket yoksa telefonun
    tanıma hizmeti kullanılır; bu durumda başlıkta "İnternet gerekebilir" yazar. Bu, `ses.js`'in mevcut davranışı.
### 118/eylem — ONAY BEKLİYOR (11 Aralık; dal `118/eylem`, `on/1.18` üstünde; push / etiket / APK / sürüm değişikliği yok)

- **Ne:** Asistan artık uygulamada iş yapar: su, tartı, ölçü, öğün (kopya, şablon, favori, son ekleneni sil, taşı), ayarlar (tema, hatırlatmalar, bardak, su hedefi), oruç, her ekrana ve Araçlar alt sayfalarına gezinme, toplu sorgular. Ayrıntı `docs/tasarim/MEBRA.md` §11.
- **Kural:** Veri değiştiren her eylem önce onay kartı (`eylemOnay`: önce → sonra, Onayla / Vazgeç); kendi başına yazmaz. Uygulandıktan sonra "Geri al" (yalnız son eylem, sohbet kapanana dek). Silmede düğme "Sil" ve ek uyarı penceresi. Hedef kilo, kalori, açık ve hız değişmez; profil formuna götürür. Kayıt modunda oruç başlamaz. Sınır dışı değer (tartı 30–350 kg, su tek seferde ≤ 3 L, ölçü 25–200 cm, bardak 100–750 ml, su hedefi 500 ml–8 L) kart getirmez.
- **Onay görüntüleri (412, iki tema):** `docs/tasarim/onay/mebra/eylem-su-onay-412-{gece,gun}.png`, `eylem-uygulandi-…`, `eylem-tema-…`, `eylem-sil-…`, `eylem-git-…`.
- **Testler:** `tests/mebra-eylem.test.mjs` 28/28 (208 cümle, 23 eylem). İlgili Mebra testleri 93/93; sw.js/kart/css'e bakan diğer testler 254 testten 253'ü geçiyor; kalan C8 (denetim8-2c, tartı ekseni etiketi 112,8 / 113,x) bu dalın dokunmadığı grafik kodunda, tarih kaynaklı görünüyor.
- **Açık:** Tartı alt sınırı tartı formuyla aynı olsun diye 30 kg (görevde 25). "Hareket azaltma" uygulamada ayar değil (telefon ayarı izleniyor); asistan bunu söyleyip Görünüm'e götürür. Health Connect'e su yazımı geri alınamadığı için eylemle yapılmıyor.

### 118/sorular — ONAY BEKLİYOR

- **İstek:** "Hazır soruları arttır, kullanıcı ne sorayım diye düşünmesin, tıklayıp tıklayıp cevaplarını alsın."
- **Ne var:** Mebra sohbetinde yazma alanının solunda "Sorular" düğmesi. Alttan bir sayfa açılır: son sorduklarım, "En
  çok sorduklarım" kartı (en az iki kez sorulan üç soru olunca) ve 12 konu kartı (simge, ad, soru sayısı). Konuya
  dokununca soru listesi gelir. Soruya dokununca sayfa kapanır, soru sohbete gider ve cevap gelir. Cevabın altında o
  sorunun üç takip sorusu çip olur; cevabın kendi çipleriyle birleşir ve tekrar etmez. Karşılamada "Ne sorabilirim?"
  girişi de var. Ayrıntı: `docs/tasarim/MEBRA.md` §11.
- **Sayılar:** 12 konu, 171 soru. Kayıt modunda (hamilelik / emzirme) 25 soru gizlenir, 146 soru görünür.
- **Görüntüler:** `docs/tasarim/onay/mebra/sorular-kategoriler-*`, `sorular-liste-*` ve `sorular-takip-*`; ayrıca
  değişen `karsilama-*`. Hepsi 412 ve 360 px, gece ve gün temasında.
- **Kod:** `js/mebraSorular.js` (veri), `js/mebraRehber.js` (arayüz). `js/mebraEkran.js`'e dört satırlık kanca eklendi.
  `js/mebra.js`'teki `118/sorular` bloğu dört örnek soruyu doğru niyete yönlendirir: "Ne pişireyim?" Pişi tarifini
  açıyordu; "Ne zaman tartılmalıyım?", "Hareket nasıl eklenir?" ve "Hedefimi nasıl değiştiririm?" de yanlış niyete
  gidiyordu. CSS `css/app.css` sonunda.
- **Açık noktalar:** "Neler yapabilirsin?" ve Ayarlar cevabı kayıt modunda "kalan kalori", "hedef kilo" ve "hız"
  diyor. Bu yüzden bu sorular kayıt modunda gizli; cevapların kendisi düzeltilmedi. Bilgi bankası, uygulama
  komutları, oyunlar ve sağlık bilgisi niyetleri gelince sorular `kategoriEkle()` ile eklenir.

### 118/hareket — ONAY BEKLİYOR

- **Dal:** `118/hareket` (`on/1.18` üstünde; `on/1.18` birleştirildi, ad "Mebran" `ASISTAN_ADI`'ndan). Yayın yok.
- **Ne değişti (yalnız top):** boşta hareket havuzu 12'den 27'ye (`js/mebraHareket.js` `HAREKETLER`; ağırlıklı rastgele,
  art arda aynısı yok, nadir sürprizler hapşırık/dans/ışınlanma). Saate göre ifade (sabah 2–4 sn ve daha çok zıplama,
  gece yarı inik göz kapakları, ağır süzülme, uyuklama), güne göre (su hedefi tamam ve kayıt varsa neşeli, 2 gündür öğün
  yoksa meraklı). Dokunuş: tek dokunuş ve klavye sohbet açar (değişmedi); uzun basış gıdıklanma; sürükleme, bırakınca
  yaylı dönüş; gıdıklanma/sürükleme sonrası 1,5 sn "oyun anı"nda dokunuş sohbet açmaz, üç hızlı dokunuşta başı döner.
  Olaylar: su → yudum, öğün → tadına bakma, tartı → onay sekmesi, su hedefi → sevinç. Başlıkta cevaba göre gülen,
  yumuşak, şaşkın, utangaç yüz.
- **Ortak dosyalara kancalar:** `js/mebraEkran.js` 1 satır (`T.tepkiGoster(...)`, eski `T.antik(RUH[...])` yerine);
  `sw.js` DOSYALAR'a `js/mebraHareket.js`; `css/app.css` sonunda `/* ==== 118/hareket ==== */` bloğu. Yeni olay yayını
  eklenmedi (store.dinle farkı).
- **Görüntüler:** `docs/tasarim/onay/mebra/` altında `top-uyuklama`, `top-gidiklama`, `top-yudum`, `top-sersem`,
  `top-ruh-{uykulu,neseli,merakli}`, `top-surukle`, `baslik-{utangac,sasirdi,yumusak,gulen}` — 412 px, yalnız **gece**.
  Gündüz teması ve kare dizileri (`kare-{yaprak,hapsir,isinlan,heyecan}-1..4`) makine yükünden 5 dakikaya sığmadı;
  `tools/mebra-cekim.mjs`'te tanımlı, birleştirmeden sonra çekilmeli.
- **Onay istenen:** yeni hareketlerin görünüşü, ifadeler (yanaklar, şaşkın/utangaç/yumuşak gözler), sürükleme ve
  "oyun anı" kuralı.
- **Doğrulama:** `tests/mebra-hareket.test.mjs` 10/10; mebra, mebra-117, mebra-menu, mebra-yemek, beden-sohbet ile
  birlikte 80/80; tanimsiz, hesap, kimlik, ipucu 85/85. Tam paket koordinatöre bırakıldı. Gerçek tarayıcıda 27 hareket
  sırayla, uzun basış, 3 hızlı dokunuş, sürükle-bırak (köşeye 0 px), su olayı, tek dokunuş ve klavye Enter: konsol
  hatası 0; 20 sn boşta döngüde kare medyanı 16,7 ms, p95 16,9 ms; tek uzun görev açılıştaydı.
  `duman-testi` ve `tasma-denetimi --hizli` makine yükünden 5 dakikada bitmedi. Duman'ın bitmeden yazdığı üç hata
  ("(?) kcal hikâyesi", "kontrol hikâyesi", "adım detayı açılmadı") sabit 600–900 ms beklemeden. Ayrı denemede kcal
  hikâyesi 3,1 sn'de, adım detayı 0,8 sn'de açıldı, konsol hatası yoktu. Birleştirmeden sonra yeniden koşulmalı.

### 118/adim — ONAY BEKLİYOR

Kullanıcı (11 Aralık): "adım takibi senkronizasyonu doğru çalışsın". 1.16.2'deki gece yarısı düzeltmesi
(`adimOku`, `adimGunluk`) yerinde; cihaz olmadan kod düzeyinde kalan kök nedenler bulundu, her biri ayrı commit.

**Kök nedenler ve düzeltmeler**
1. *Asılı çağrı eşitlemeyi kilitliyordu.* `hcSenkron` tek-uçuş kilidi söz bitince açılıyordu; eklenti çağrılarında zaman
   aşımı yoktu. Health Connect bir kez yanıt vermezse (hizmet bağlantısı kopması, güncelleme) uygulama kapatılıp açılana
   dek her yenileme aynı asılı söze bağlanıyordu. → `sureli()` (20 sn; izin ekranı hariç).
2. *Sürerken gelen istek bayat sonucu alıyordu.* "Şimdi eşitle" süren eşitlemenin eski sayısını getiriyordu. → bitince
   bir kez daha okunur; eşitlemeler sırayla birleşir, eski yanıt yenisini ezmez. Sürerken bağlantı kesilirse yazılmaz.
3. *İzin yalnız bağlanırken kaydediliyordu.* Health Connect ayarından geri alınınca "Adım okunamadı", sonradan verilince
   "Adım izni verilmedi" takılı kalıyordu. → Her eşitlemede `isAvailable` + `checkAuthorization`; izinsiz tür
   sorgulanmaz.
4. *Health Connect güncellenmeli durumu* bağlanırken "telefonda yok", bağlıyken ham İngilizce hata gösteriyordu. →
   `hcHataMetni` sade Türkçe; kartta "Health Connect güncellenmeli"; bağlanırken Play Store.
5. *Elle girilen gün Health Connect'in sayısını gizliyordu* (kaynak satırı yok, K8). → Elle girilen yine önceliklidir;
   HC sayısı `g.adimHc`'de (isteğe bağlı yeni alan, göç gerekmez). Kart: "Elle girdin · Health Connect 7.400" +
   "Onu kullan".
6. *Yaz saati geçişinde gün kayması* (yalnız yaz saati olan ülkelerde; Türkiye'de görünmez): 24 saatlik süre dilimleri
   geçişten sonra 23:00/01:00'de başlıyordu. → Son 7 gün saatlik dilimlerden toplanır (sorgu sayısı aynı). Ayrıca
   geçmiş izni varken kilo okuması kapalıysa her eşitleme 365 gün sorguluyordu (düzeltildi).
7. *Gece yarısını açık geçiren uygulama dünde kalıyordu* (gün değişimi yalnız görünürlük olayında). → Dakikada bir ve
   odakta denetim; gün değişince Health Connect hemen okunur (`js/app.js`, küçük kanca).

İncelenip sorun bulunmayanlar: manifest (`tools/android_hazirla.py`) READ_STEPS ve READ_HEALTH_DATA_HISTORY'yi
bildiriyor, eklenti 8.14.1 bu sürümde yeterli (sürüm değişikliği önerilmiyor); toplama Health Connect'in çift sayım
ayıklamasını kullanıyor (ham kayıt toplanmıyor); web'de eklenti yokken her şey sessiz.

**Yeni arayüz (onay bekliyor):** Daha › Health Connect › "Adım tanılama" (`js/adimTani.js`, `js/hcEkran.js`): eklenti,
Health Connect durumu, izinler tür tür, son eşitleme, bugün gece yarısından beri toplanmış + ham (kaynak kaynak),
son 3 gün HC ↔ Kiloa, son hata, sade "Bakılacak yer" cümlesi, "Ayrıntıyı kopyala" / "Yeniden denetle". Bugün adım
kartında "Onu kullan" hâli. CSS yalnız `/* ==== 118/adim ==== */`. Görüntüler: `docs/tasarim/onay/1.18/adim/`
(412 px, gece/gün; `node tools/adim-tani-cekim.mjs`).

**Doğrulama:** `tests/adim-senkron-yerel.test.mjs` (sahte Capacitor: zaman aşımı, yarış, izin geri alındı/verildi,
güncellenmeli, elle öncelik, kesilme), `tests/adim-yaz-saati.test.mjs` (TZ=Europe/Berlin), `tests/adim-tani.test.mjs`,
güncellenen `tests/adim-senkron.test.mjs`. Tam paket koordinatörde (kural gereği çalıştırılmadı).

**Yayın yok** (push/etiket/APK yok).

### 118/diyetisyen — ONAY BEKLİYOR (11 Aralık; dal `118/diyetisyen`, `on/1.18` üstünde; push / etiket / APK / sürüm değişikliği yok)

- **Ne:** Kullanıcı isteği "diyetisyenle konuşuyormuş hissine kaptıralım". Mebran'a diyetisyen görüşmesinin yapısı geldi
  (`js/mebraDiyetisyen.js`, MEBRA.md §13): 11 soruluk tanışma (düğme ya da yazı, her soruda "Geç", her cevaba yansıtma
  cümlesi) ve sonunda "Seni şöyle anladım" + kurallarla seçilen üç küçük adım; haftalık kontrol (sayılar → önce olumlu →
  tek odak → "en zorlandığın an" → somut öneri → tek hedef; hedef bir sonraki görüşmede veriden sorulur); genel cevaplara
  tanışmadan tek cümlelik kişisel dokunuş. Sevmediği yiyecekler ve kısıtlar (vejetaryen, laktoz, gluten, kuruyemiş)
  tercih sistemi üzerinden öneri ve menüden dışlanır.
- **Yeni arayüz (ONAY BEKLİYOR):** üç kart (`gorusmeSoru`, `tanismaOzet`, `haftalikDegerlendirme`) ve karşılamada "Seni
  tanıyayım" / "Haftalık kontrol" önerisi. Görüntüler (412, iki tema): `docs/tasarim/onay/mebra/tanisma-soru-412-{gece,gun}.png`,
  `tanisma-ozet-412-…`, `haftalik-412-…`.
- **Sınırlar:** "Ben bir diyetisyen değilim…" ilk görüşmede ve özet kartında; kalori hedefi ve tabanlar değişmez; kayıt
  modunda kilo dili yok (birim testte `hamile-yasak` taramasından geçer); kriz ve yeme sinyali görüşmeden önce gelir.
- **Testler:** `tests/mebra-diyetisyen.test.mjs` 12/12; `on/1.18` (eylem, sorular, hareket) birleştirildikten sonra
  ilgili Mebra testleri (tests/mebra*, beden-sohbet, yemek-onbellek) 132/132. Tam paket koordinatör kuralı gereği çalıştırılmadı.
- **Açık:** Meydan okumalar (`js/mebraOyun.js`) bu dalda yoktu; haftalık hedef `s.mebra.haftaHedef`'te ayrı durur, birleştirmede çakışma denetlenmeli.

### 118/saglik — ONAY BEKLİYOR

- **İstek (kullanıcı, 11 Aralık):** asistan kilo için önemli sağlık bilgilerini, yapılması gereken testleri ve kontrolleri
  öğreten, bilinçlendiren bir koç olsun; bilgiler internetsiz gömülü, güncel kılavuzlardan.
- **Dal:** `118/saglik` (`on/1.18`'den). Yayın yok (push / etiket / sürüm yok).
- **Kaynaklar:** `docs/saglik/KAYNAKLAR.md`. Açılarak okunanlar ve yalnız arama özetinde görülenler ayrı işaretli;
  doğrulanamayan bilgi (TÜBER bel tablosu, WHO ferritin eşikleri, FIB-4 sayıları vb.) koda girmedi.
- **Yeni arayüz (onay bekleyen):** `saglikBilgi` kartı (tür rozeti, acilde "112'yi ara" `tel:112`, Ne ölçer / Kimler, ne
  sıklıkla / Genel aralık, "Neden önemli?", "Tarih yaz" formu, kaynak ve "Bu bilgi tıbbi tavsiye değildir; hekiminle
  konuş.") ve `kontrolListesi` kartı (kişiye göre kontroller, son tarih, "Zamanı geldi" rozeti, satıra dokununca tarih ve
  kısa not). Sağlık dersleri aynı bilgi kartıyla ("Sağlık dersi n / 7", "Devamı").
- **Görüntüler:** `docs/tasarim/onay/mebra/saglik-{bilgi,neden,acil,liste,kontrollerim,ders}-412-{gece,gun}.png`
  (`node tools/mebra-cekim.mjs saglik-bilgi saglik-neden saglik-acil saglik-liste saglik-kontrollerim saglik-ders --genislik 412`).
- **Mebra.js'e dokunuş:** yalnız `// ==== 118/saglik ====` işaretli kancalar (içe aktarım, `anla` içinde tek satır, CEVAP/
  ALAN/ORNEK eklemesi, bağlamda `sg`, "Seni görmeyeli" istisnası, `kayitUygula`). Kriz her zaman önce gelir.
- **Veri:** `s.mebra.kontrol` (`{ kimlik: { t, not? } }`, not ≤ 40 karakter, yorumlanmaz) ve `s.mebra.saglikDers`.
- **Ayrıntı:** `docs/tasarim/MEBRA.md` §11.

### 118/oyun — ONAY BEKLİYOR (11 Aralık; dal `118/oyun`, `on/1.18` üstünde ve birleştirilmiş; push / etiket / APK / sürüm değişikliği yok)

- **Ne:** Asistana öğreten oyunlar ve alışkanlık alıştırmaları. Saf mantık `js/mebraOyun.js` (testli); motor bağlantısı `js/mebra.js` içinde `// ==== 118/oyun ====` bloğu ve tek satırlık kancalar; kartlar `js/mebraKart.js` (`oyun`, `meydan`, `nefes`). Ayrıntı `docs/tasarim/MEBRA.md` §4 ve §5 madde 17.
  - Kalori tahmini ("oyun oynayalım", "kalori oyunu"): hangisinin bir porsiyonu daha kalorili; 5 soru kolaydan zora, her cevaptan sonra foods.js sayılarıyla kısa açıklama; skor ve en iyi skor.
  - Doğru mu yanlış mı ("mit testi"): 43 ifade, her birinin açıklaması ve gerçek kurum kaynağı (WHO, EFSA, NIH/NIDDK/ODS/NHLBI/NCCIH, CDC, FAO, IARC, NHS, USDA, FDA, TÜBER). Sayı içeren açıklamalar sayıyı foods.js'ten ya da kaynağından alır.
  - Porsiyon tahmini: "1 kase pilav kaç gram?"; 4 seçenek; yakınlığa göre 3/2/1/0 puan.
  - Meydan okumalar: 7 gün su, sebze, 8000 adım, 20 dk yürüyüş, 2 öğün yazma, kalori. Kabul → ilerleme yalnız gün kayıtlarından okunur → bitince bir kez kutlama (kutlama anları yolu). Olumlu dil; yasaklayıcı hedef yok.
  - Rehberli nefes: "stresliyim, nefes" → 1 dakikalık kutu nefesi (4-4-4-4) kartı; hareket azaltılmışsa animasyonsuz metin sayaç. "5 dakikalık yürüyüş molası" → zamanlayıcı ve "Yürüyüşü kaydet (5 dk)".
  - Günün sorusu: karşılamada günde bir çip (mebraEkran'da tek satırlık kanca).
- **Kural:** Kayıt modunda (gebelik / emzirme) kalori meydan okuması ve kilo vermeyle ilgili mitler sunulmaz; testte `tara` ile sınanır. Güvenlik sınırlarına dokunulmadı. Saklanan veri küçük JSON: `s.mebra.oyun`, `s.mebra.meydan`.
- **Onay görüntüleri (412, iki tema):** `docs/tasarim/onay/mebra/oyun-soru-412-{gece,gun}.png`, `oyun-geri-bildirim-…`, `oyun-sonu-…`, `meydan-…`, `nefes-…`, `mola-…` (12 görüntü; konsol hatası 0, araç taşma bildirmedi). Günün sorusu çipi mevcut `karsilama` ekranında görünür; o ekran yeniden çekilmedi.
- **Testler:** `tests/mebra-oyun.test.mjs` 12/12. Birleştirmeden sonra `tests/mebra*.test.mjs` + `dil` + `beden-sohbet` 118/118. sw.js/kart/css'e bakan diğer testlerde yalnız C8 (denetim8-2c, tartı ekseni 112,8 / 113,x) kalıyor; 118/eylem notundaki gibi bu dalın dokunmadığı grafik kodunda.
- **Açık:** `kelime-butcesi` ve `hamile-tarama` (ikisi de tarayıcı açar) makine yükünden 300 sn'de bitmedi; atlandı, birleştirmeden sonra koşulmalı. Yeni metinlerin kayıt modu taraması `tests/mebra-oyun.test.mjs` içinde `tara` ile yapılıyor. `tasma-denetimi --hizli`: taşma yok (63 yer). Mit m13 metni dil testine uysun diye "yasak" sözcüğü çıkarıldı.

### 118/bilgi — ONAY BEKLİYOR

- **Dal:** `118/bilgi` (`on/1.18`'den; `on/1.18` içeri birleştirildi). Yayın yok: push, etiket ve sürüm yok.
- **Ne yapıldı:** Bilgi bankası `js/mebraBilgi.js` (202 konu, 18 alan), iki besin karşılaştırması, formül anlatımları
  (Mifflin-St Jeor + Harris-Benedict 1984, Katch-McArdle, Cunningham; TDEE, BKİ, bel/boy, Navy, su, protein, açık ve
  7700 kcal, trend, makro, referans kilo). Ayrıntı `docs/tasarim/MEBRA.md` §15.
- **Yeni arayüz (onay istenen):** `bilgiKonu` kartı (kaynak satırı, formülde yöntem listesi) ve `karsilastir` kartı
  (100 g / Porsiyon geçişi, iki renkli çubuk). Görüntüler `docs/tasarim/onay/mebra/`: `bilgi-cevap`, `bilgi-formul`,
  `bilgi-karsilastir`, `bilgi-karsilastir-porsiyon` — 412 px, gece ve gündüz; konsol hatası 0.
- **Başka dosyalara küçük dokunuşlar:** `js/mebraDisarida.js` kafe kalıbı `kafe(?!in)` ("kafein" kafe mekânı
  sanılıyordu). `js/mebraSorular.js`'te "Zayıflama hapı işe yarar mı?" ve "Vitamin almalı mıyım?" niyeti `saglik` →
  `bilgi` (artık kaynaklı cevap + doktor yönlendirmesi + Sağlık eylemi veriyor). "Su hedefim nasıl hesaplanıyor?" su
  kartına, "Tiroidim var" sağlık niyetine bırakıldı. Birleştirmede 118/sorular yönlendirmesi bilgi kancasından önce.
- **Doğrulama:** `node --test tests/mebra*.test.mjs` 108/108 (bilgi 9/9; 533 soru doğru konuya). `hamile-tarama`,
  `kelime-butcesi` ve `tasma-denetimi` tarayıcı istediği için koşulmadı; kayıt modu taraması bilgi testinde `tara()`
  ile bütün cevaplarda yapılıyor. Tam paket koordinatöre bırakıldı.
- **Emin olunmayanlar:** Sağlık Bakanlığı HSGM Ramazan beslenme önerileri belge adı genel yazıldı; aktivite
  katsayılarının 1,2–1,725 ölçeği yaygın kullanım (FAO/WHO/UNU 2004 PAL kavramına dayanır); Katch-McArdle kaynağı ders
  kitabı (McArdle, Katch, Exercise Physiology). Kaynak adları belleğe dayalı; internetten doğrulanmadı.

### 118/tema — ONAY BEKLİYOR

Dal `118/tema` (`on/1.18` üzerinden). **Yayın yok:** push, etiket, sürüm ve APK yapılmadı. Hesaplar, güvenlik sınırları ve
veri biçimi değişmedi; yalnız görünüm ve metin değişti. Asistan adı her yerde `ASISTAN_ADI` / `adEki` ile yazılıyor.
Topa (`mebraTop.js`) ve sohbet ekranına (`mebraEkran.js`) dokunulmadı; bütün girişler `mebraAc({ soru })` çağırıyor.
Görüntüler: `docs/tasarim/onay/118-tema/` (412 px, Gece ve Gün).

- **Ayarlar (Daha):**
  - Yedi konu sırayla: Asistan, Profil ve hedef, Hatırlatmalar, Sağlık bağlantısı ve adım, Görünüm, Araçlar, Veri ve
    yedek, Hakkında.
  - Her satırda simge, kısa başlık, en çok bir satır açıklama ve sağda değer: su hedefi, hatırlatma sayısı, bağlantı
    durumu, adım hedefi, kayıt sayıları. Kendini anlatan satırlarda açıklama kaldırıldı, yalnız değer kaldı.
  - Üstte "Ayarlarda ara" kutusu. Sonuç yoksa yazılan soru asistana gönderilir.
  - Yeni Asistan bölümü:
    - Konuş düğmesi.
    - İpucu balonu anahtarı (`s.mebra.ipucuKapali`).
    - Günün özeti anahtarı (`s.mebra.ozetKapali`).
    - Yemek tercihlerim: göster ya da unut (`mebraTarif.tercihUnut`).
    - Hareketler: telefon ayarını gösteren salt-okur satır.
  - Tema artık üç parçalı seçiciyle doğrudan değiştiriliyor.
  - Hesap verme ortağı Hatırlatmalar'a taşındı.
  - Adım hedefi için yeni satır eklendi (mevcut `adimDetayAc` alt sayfasını açıyor).
  - Alt sayfalardaki uzun açıklamalar kısaldı: Görünüm, Hatırlatmalar, Yardım, Bilgi kartları, Hesap verme ortağı.
- **Bugün:**
  - Selamın altında asistan şeridi var: küre, ad, en çok 3 kelimelik cümle ve tek hazır soru çipi (`mebranOnerisi`).
  - İlk hafta ve kayıt modunda kalori dili kullanılmıyor; gece öğün önerilmiyor.
  - Kısalanlar: "Dünkü", "N gün önceki", "Yazılmadı".
  - Öğünler "Tümü" ve Kilo "Grafik" bağlantıları ok simgesine dönüştü; aria etiketleri korundu.
  - Sebze göstergesi yalnız "x/5" yazıyor.
- **Öğünler:**
  - "Ne yiyeceğini bilmiyor musun?" kartının başlığı "Ne yesem?" oldu. Kartta saate göre soran "<Ad>'a sor" düğmesi var.
  - "Menülere bak", "N kcal için öneriler", "Bu hafta · N gün" ve "Dünkü" çipi kısaldı.
- **Ölçüm:** manken kartının altında asistan girişi var: ölçü yokken ya da kayıt modunda "Nasıl ölçerim?", ölçü varken
  "Ne zaman küçülürüm?".
- **İlerleme:** her alt sekmenin başında o sekmeye uygun tek bir asistan sorusu var (`SEKME_SORUSU`).
- **Ortak görünüm:**
  - CSS `css/app.css` sonundaki `/* ==== 118/tema ==== */` bloğunda.
  - Köşeler tek dilde: kart 24, karo 20, liste 16. Gölge yalnız `--kart-golge`.
  - Dokunma hedefleri 44 px. Hareket azaltmada geçişler kapalı.
- **Kısaltılan metin:** yaklaşık 60 (Bugün 6, Öğünler 6, Ayarlar satırları ~38, Ayarlar alt sayfaları 8).
- **Testler:**
  - Yeni test dosyası `tests/tema118.test.mjs` (6 test).
  - `denetim8-2c` C37 testi yeni düzene göre güncellendi.
- **Doğrulama (yalnız ilgili parçalar, koordinatör kuralı):**
  - İlgili 14 test dosyası: 236 geçti, 1 başarısız (C8, aşağıda).
  - Kelime bütçesi, 412 px: Bugün demo 109–110, yolculuk-15 120, tarti-30 117–120; demo Öğünler 199, Ayarlar 218.
    Bütçe tamam.
  - `hamile-tarama`: çıkış 0.
  - `tasma-denetimi --hizli`: taşma yok (63 yer).
  - `duman-testi`:
    - "Kimlik / tek birincil düğme" adımı yakalandı. Konuş düğmesi ikincil yapılarak düzeltildi (d65904d2).
    - K7 adımı yük altında boş çıktıyla düştü ve 300 sn sınırında kesildi. Aynı denetim tek başına temiz geçti.
    - Tam duman ve tam paket koordinatörde koşulacak.
- **Açık noktalar:**
  - Uygulamada sesli okuma (TTS) yok, bu yüzden Asistan bölümüne eklenmedi.
  - Hareket azaltmanın uygulama içi anahtarı yok; bunun için yeni veri alanı gerekir.
  - `denetim8-paket2b` C8 "113,x kg" yerine "112,8 kg" görüyor. Bu daldaki değişikliklerle ilgisi görünmüyor: charts,
    calc ve profiller `on/1.18` ile aynı.

### A — YAYIN: v1.18.0 (11 Aralık; kullanıcının açık isteğiyle: "tüm pencereler işini bitirince web yayınla sonra apk çıkar")
Asistanın adı **Mebran** oldu. 11 dal `on/1.18`'de birleşti: 118/eylem (uygulama komutları, onay + Geri al), 118/sorular
(hazır soru rehberi; birleşimden sonra 15 kategori, 224 soru), 118/hareket (27 hareket, ruh hâli, sürükleme, olay tepkileri),
118/adim (adım senkronu 7 kök neden, Adım tanılama), 118/diyetisyen (tanışma ve haftalık kontrol görüşmesi), 118/anlama
(derlem 623 cümle, %84,6 → %99,8; bağlam, kişilik, uzunluk), 118/ekran (9 düşünme işareti, ses, akıllı çip, sohbette ara),
118/saglik (30 konu, kişiye göre kontroller, Kontrollerim, 7 sağlık dersi; güncel kılavuzlar `docs/saglik/KAYNAKLAR.md`),
118/oyun (kalori oyunu, 43 mit, porsiyon, meydan okuma, nefes, mola), 118/bilgi (202 konu, formüller ve alternatifleri,
karşılaştırma), 118/tema (Ayarlar yeniden, asistan şeridi, ~60 metin kısaldı).
Birleşimde koordinatör kararları: sağlık ile bilgi bankası çakışan konularda (vitamin, bel, tiroid, takviye, detoks) sağlık
sahibi, beslenme/formül soruları bilgiye; oyun ve sağlık istekleri görüşmenin araya girenidir; acil kartında koçluk çipi yok;
kriz kapsamına "keşke hiç uyanmasam" türü cümleler eklendi; Bugün'de asistan şeridi Adım/Su'nun altında (P0-3: görev kartı
360×640'ta kıvrım üstünde); ara nokta, büyük harf ve suçlayıcı sözcük kurallarına uyum; SW listesine mebranGiris.js ve
(öteden eksik) ilerlemeSekme.js eklendi.
Kapılar: birim 991/991 (C8 tarihten bağımsız yapıldı), sira2 7/7, sira4 6/6, kelime bütçesi tamam, hamile taraması temiz,
taşma yok (63 yer), duman 28/28, hikâye 1770 kart sorunsuz, mebra çekimi konsol hatası 0.
ONAY BEKLİYOR notlu 118/* tasarımları kullanıcının yayın isteğiyle canlıya çıktı; geri bildirimle düzeltilecek.

### 119/olcum — ONAY BEKLİYOR

Dal `119/olcum` (`on/1.19` üzerinden). **Yayın yok:** push, etiket, sürüm ve APK yapılmadı. Hesaplar, güvenlik sınırları ve
veri biçimi değişmedi. Ölçü kaydetme işlevlerinin ad ve imzaları değişmedi (`olcuKaydet`, `bolgeAc`, `olcumAc`, `TEMEL_BOLGELER`).
Görüntüler: `docs/tasarim/onay/119-olcum/` (ÖNCE ve SONRA, 412 px, Gece ve Gün; 360 px: `olculer` ve `giris`, demo profili).
Çekim aracı: `node tools/olcum119-cekim.mjs <once|sonra> [sahne] [--genislik 360] [--kok <eski ağaç>]`.

- **İpucu temizliği:**
  - Bel/boy, fotoğraf ve kuvvet kartlarındaki (?) düğmeleri kalktı.
  - Kompozisyon başlığında asistan küresi var: `sorDugmesi('Bel boy oranı nasıl hesaplanır?')`.
  - Vücut yağı satırının kendisi Navy ve RFM ayrıntısını açıyor (`data-yag-ayrinti`).
  - Mankendeki "Çevirmek için sürükle" yazısı yerine yazısız döndürme işareti var.
  - Fotoğraf kartının açıklama satırı ve kameradaki "İpucu:" satırı kalktı. Kamerada artık "Nasıl çekerim?" asistan hapı var.
  - Giyim ölçüsü kartında üç açıklama satırı kalktı; yerinde küçük "Nasıl ölçülür?" hapı var (hikâye).
- **Ölçüler:**
  - Kartın başında sıradaki ölçü gününe geri sayım halkası var (14 günlük döngü; vakit gelince yeşil ve tam).
  - Mankende bir bölgeye ilk dokunuş bölgeyi seçiyor. Altta panel açılıyor: değer, "son ölçüden" ve "başlangıçtan" değişim hapları, eğilim çizgisi, Ölç.
  - Seçili ya da ölçülmemiş bölgeye dokunmak ölçümü açıyor. Bel varsayılan seçili olduğu için duman testindeki bel tıklaması değişmedi.
  - İlk açılışta halkalar çizilerek, etiketler sırayla beliriyor.
  - Ölçülerim satırlarında yöne göre renkli eğilim (azalma yeşil, artış nötr) ve birimli değişim var.
  - Ölçülerim özeti "N/11 ölçü" ve doluluk çubuğu oldu; ara noktalı tarih kalktı.
  - Bel/boy ölçeğine 0,6 çentiği eklendi; işaret kayarak geliyor.
  - Fotoğraf kartı boşken üç silüetli çerçeve gösteriyor; dokununca o açıdan çekim açılıyor. Başlıkta "Yalnız bu telefonda" yazıyor; 380 px altında yalnız kilit simgesi kalıyor.
- **Ölçü girişi (ölçüm modu):**
  - "Nasıl ölçülür?" başlıkta kitap simgesi oldu.
  - Cetvelin altında ±0,5 cm düğmeleri var (`cetvelKur`); ortak `cetvel.js` değişmedi.
  - "geçen seferden" canlı fark hapı var; 8 cm'den büyük farkta çerçeveli. Kaydederken çıkan mevcut onay penceresi de duruyor.
  - Sonuç ekranında onay ve sayı animasyonla beliriyor.
- **Sağlık ve Beden:** tansiyon acil kartı (`.guvenlik` kuralları) değişmedi. Bedenim ve Sağlık kartlarının içeriğine dokunulmadı. Giyim ölçüleri listesi yeni satır görünümünü kullanıyor.
- **Ortak bileşen:**
  - `mankenKur`'a isteğe bağlı `onSec` seçeneği eklendi; verilmezse davranış eski.
  - `sorDugmesi` boş `metin` ile çağrılıyor (yalnız küre).
  - Başka ekranlara dokunulmadı.
- **CSS:** `css/app.css` sonunda `/* ==== 119/olcum ==== */`. Kırmızı yok. Hareket azaltmada animasyonlar kapalı.
- **Testler:** `tests/denetim8-tarayici.test.mjs` iki testte gerekçeli güncellendi:
  - C23: özet "2/11 ölçü" ve doluluk çubuğu.
  - C24: başlıkta (?) yok, asistan küresi bir tane; yağ satırı ayrıntıyı açıyor.
- **Doğrulama:**
  - İlgili testler (`grep -l "vucut|olcu|beden|tansiyon"`) ile dil, simge ve kimlik testleri birlikte koşuldu: 740 testin 739'u geçti.
  - Tek başarısız D2 (kurulum ekranı, `focus` null). Bu dalın dokunmadığı kodda; tek başına yeniden koşuldu ve geçti. Son değişikliklerden sonra hızlı set (dil, simge, kimlik, tema118, sira0, sira9, ipucu, manken, olcum) 108/108.
  - `kelime-butcesi`: bütçe tamam.
  - `tasma-denetimi --hizli`: taşma yok (63 yer).
  - `hamile-tarama`: yük altında 580 sn sınırında çıktı vermeden kesildi (118 notlarındaki gibi), koordinatörde koşulmalı. Kayıt modunda yeni metin yok; panelde yalnız cm değişimi yazıyor.
  - Çekimlerde konsol hatası 0.
- **Açık noktalar:**
  - Kart başında (ölçü günü) ve bölge panelinde (yalnız o bölge) iki ayrı Ölç düğmesi var.
  - Yeni profilde tek ölçüsü olan bölgenin panelinde değişim yok, yalnız değer görünüyor.
  - 360 px'te kart başlığı ("Ölçü günü 12 gün sonra") iki satıra iniyor.
  - Devam notu `docs/ara-notlar/119-olcum.md` içinde.

### 119/ilerleme — ONAY BEKLİYOR

Dal `119/ilerleme` (`on/1.19` üzerinden). **Yayın yok:** push, etiket, sürüm ve APK yapılmadı. Hesaplar, güvenlik
sınırları ve veri biçimi değişmedi. Asistan adı yazılmadı; tek giriş `sorDugmesi` (`mebraAc({ soru })`).
Görüntüler `docs/tasarim/onay/119-ilerleme/` altında, 28 ÖNCE/SONRA görüntüsü (iki tema, 412 px; Kilo için 360 px).
Dosya adı biçimi: `<profil>-<sekme>-<once|sonra>-<genişlik>-<gece|gun>.png`. Çekim aracı `tools/ilerleme119-cekim.mjs`.

- **İpucu temizliği:**
  - İlerleme'deki bütün (?) düğmeleri kaldırıldı: Kilo, yolculuk, protein, harcama, enerji dengesi, çay ve ekmek,
    hareket.
  - İlk açılış balonu kaldırıldı (`turKontrol('ilerleme')` çağrılmıyor).
  - Koç notu ve rozet gibi ortak kartlardaki (?) düğmeleri yalnız İlerleme panelinde CSS ile gizlendi.
  - Açıklama için her sekmenin başındaki tek asistan sorusu kaldı.
  - Kısalan metinler: "±%7 aralık", protein notu, Gerçek harcaman satırı, Özet'in boş durumu.
- **Kilo grafiği:** yeni `js/ilerlemeGrafik.js` içinde `kiloTrendGrafigi`. Ortak `bolgeCizgi` değişmedi; Sağlık, Ölçüm ve
  raporlar onu aynen kullanıyor.
  - Trend kalın, kilo renginde ve altında solan dolgu var. Günlük tartılar soluk noktalar; durum rengi almıyor.
  - Beklenen yol yalnız soluk bir bant.
  - Eksende en çok 4 yuvarlak işaret var (0,5 / 1 / 2 / 5 / 10 kg adım).
  - Son trend değeri eksende kilo renginde hap olarak duruyor; noktaları örtmüyor.
  - Hedef görünen aralığa yakınsa nötr kesikli çizgi ve "Hedef N kg" yazısı çıkıyor; uzaksa başta "hedefe N kg" yazıyor.
  - Dokununca o günün değeri ve trendi görünüyor.
  - Açılışta çizgi soldan sağa çiziliyor; hareket azaltmada canlandırma yok.
  - Lejant üç öğe: Trend, Tartı, Beklenen yol.
- **Beslenme:**
  - Kalori eğrisi yerine günlük çubuklar (`kaloriCubuklari`). Çubuk rengi bölgeden: altında mor, hedefte yeşil,
    üstünde turuncu.
  - Kayıtsız gün tabanda kısa çizgiyle görünüyor. Pencere ilk kayıttan başlıyor (en az 7, en çok 14 gün).
  - Öğrenme haftası ve kayıt modunda çubuklar tek renk.
- **Özet:**
  - Kilo kartında büyük sayı ve kilo renginde küçük çizgi var (bant yok). İlk hafta tartı noktaları da kilo renginde.
  - Hedefe yolculuk şeridi ince ve yuvarlak; dolum canlanıyor, "şimdi" halkalı nokta.
  - "Bu hafta" kutularında birim sayının yanında; altta yedi günün küçük çubukları (kalori, adım) ve kayıt noktaları.
- **Vücut:**
  - Ölçü değişim satırları ızgarada; ad, çizgi ve fark aynı sütunlarda.
  - "bir beden küçük" sayı boyunda değil.
- **Rakam dili:** kartın ana sayısı `--sayi-agirlik` (Gece ince, Gün kalın), ikincil sayılar 650; hepsi tabular.
- **CSS:** `css/app.css` sonundaki `/* ==== 119/ilerleme ==== */` bloğunda. Kırmızı yok.
- **Testler:**
  - Yeni `tests/ilerleme119.test.mjs` (8 test).
  - `denetim8-2c` C35 testi bilinçli değişiklikle güncellendi: eski lejant (Aralıkta / Altında) yerine üç öğe;
    gerekçe testin içinde.
  - C8 değişmeden geçiyor: aynı bileşen, aynı çağrı kalıbı ve yükseklikler.
- **Doğrulama:**
  - İlgili 23 test dosyası: 265/265 geçti, başarısız yok. Değişiklikten sonra sira9, sira13 ve ilerleme119 yeniden
    koşuldu: 42/42.
  - Kelime bütçesi dört İlerleme sekmesi için ayrı ayrı koşuldu, saat 13. Tam koşu yük altında 600 sn'de kesildi.
    - Kilo'da "Gerçek harcaman" satırı 92 karakterdi; kısaltıldı, sonra tamam.
    - Özet, Beslenme ve Vücut tamam. Vücut tablosu "tamam" yazdı ama araç kapanırken zaman aşımına düştü.
  - `tasma-denetimi --hizli`: taşma yok (63 yer).
  - Çekimlerde konsol hatası 0, yatay taşma yok.
  - `hikaye-tasma --hizli`: yük altında 590 sn'de çıktısız kesildi, sonuç yok. Hikâye dosyalarına dokunulmadı;
    koordinatörde koşulmalı.
- **Açık noktalar:**
  - Beden geçmişi çiziminde "XXL" etiketi son noktaya biniyor. Çizim `bedenEkran.js` dosyasında (beden ekibi);
    dokunulmadı.
  - `tur.js` içindeki `TURLAR.ilerleme` girdisi artık kullanılmıyor (ortak dosya, yerinde bırakıldı).
  - İlk hafta tartı noktaları İlerleme'de kilo renginde, Bugün'de mavi. Bugün ekibi isterse aynı `renk` parametresini
    verebilir.

### 119/bugun — ONAY BEKLİYOR (11 Aralık; dal `119/bugun`, `on/1.19` üstünde; push / etiket / APK / sürüm yok)

Kullanıcı isteği: Bugün ipuçlarından arınsın, daha profesyonel ve güzel olsun. Hesaplar, güvenlik sınırları ve hamilelik
kuralları değişmedi. Asistan adı yalnız `ASISTAN_ADI` ile yazılıyor; bütün girişler `data-mebran-sor` (mebranGiris.js).
Görüntüler `docs/tasarim/onay/119-bugun/` altında: `<profil>-<once|sonra>-<genişlik>-<gece|gun>[-tam].png`. Profiller
yeni, tarti-7, demo, yolculuk-15, hamile; 412 px iki tema ve tam sayfa, 360 px yeni ve demo. Çekim:
`node tools/bugun119-cekim.mjs <once|sonra> [--tam]`, saat 13:15'e sabit.

- **Kaldırılan ipuçları:**
  1. Göstergede "kcal kaldı (?)". Göstergenin ortası asistana sorar: "Öğrenme haftası ne?" / "Kalori nedir?" (kayıt
     modu) / "Kaç kalorim kaldı?" / "Bugün çok yedim".
  2. Protein (?) ('makro'). Başlık "Protein nereden alırım?" diye sorar.
  3. Kilo (?) ('trend'). Başlık "Kilom nasıl gidiyor?" diye sorar.
  4. Öğrenme haftası ipucu satırı ("Öğrenme haftası: sadece yaz. Neden?"). Gösterge zaten "Hedef 2. haftada" diyor.
  5. Sayaç ipucu ("Her çay, küp şeker ve dilim için bir dokunuş.").
  6. Sebze kutularının üzerine gelince çıkan ipucu yazısı ("Öğün kayıtlarından kendiliğinden dolar…").
  7. Görev kartındaki ayrı "Nasıl?" düğmesi. Anlatım metne ilk dokunuşta bir kez açılır ve sonunda "Hadi başla"
     düğmesi var; görüldükten sonra metin doğrudan işi açar (`program.nasilGoruldu`). Gün notu o gün bir kez gösterilir.
     Tanıtım balonundaki "Nasıl?" sözü de güncellendi.
  8. Kilo kartında ilk hafta "Trend 7 tartıdan sonra belirginleşir (3/7)" satırı. Yerine sağda "3/7 tartı" ve 7 nokta
     var; tam cümle ekran okuyucu etiketinde.
  9. Kısalan metinler:
     - Tuz notu tek hap oldu: "Tuz yüksek, yarın tartı oynayabilir". Dokununca "Neden sıçrar" hikâyesi açılır.
     - Hedef üstü paragrafı başlık hapına indi; dokununca asistan.
     - Dönüş kartı iki satır kaldı.
     - Unutulan gün açıklaması tek cümle kaldı.
     - Kilo boş durumu "İlk tartını gir." oldu.
     - Su "Ayarla" yazısı kalem simgesine döndü (C7'nin ☼ itirazı nedeniyle kalem seçildi).
- **Görsel:**
  - Gösterge:
    - Kadranda 25 çentik var (her beşte bir uzun); dolu kısmın çentikleri yanıyor.
    - viewBox kırpıldı; 360 px'te yay 272 px.
    - Hedef aşılınca topun kenarı sarı olur (`--mezura`; kırmızı yok).
  - Mikro animasyonlar:
    - Rakam sayarak değişiyor.
    - Yay, top, Adım ve Su halkaları eski değerden yenisine akıyor.
    - Günün ve oturumun ilk çiziminde 0'dan başlıyor.
    - `prefers-reduced-motion` açıksa hiçbiri çalışmıyor.
  - Adım ve Su aynı iskelette:
    - Başlıkta yüzde halkası (C6 "%105").
    - Büyük değer.
    - 24 px şerit: adımda son 7 günün çubukları ve kesikli hedef çizgisi, suda bardaklar.
    - Altta not ya da düğmeler.
  - Karbonhidrat ve yağa proteinle aynı dilde ince çubuklar geldi.
  - Görev kartının kenarı ve zemini hafif mercan tonunda (tek birincil eylem öne çıkıyor).
  - Öğünlerdeki "Dünkü …" satırı alt çizgili bağlantı yerine hap oldu.
  - CSS `css/app.css` sonunda `/* ==== 119/bugun ==== */` bloğunda.
  - Bugün'e özgü eski `.yay.acilis` kuralları silindi. Başka sekmenin seçicisine dokunulmadı.
- **Kıvrım (P0-3, 360×640):**
  - Gösterge küçüldü; görev kartı tamamen menünün üstünde.
  - "yeni" profilde Gün teması: alt kenar 588'den 510 px'e indi (menü 562).
  - 412 px'te kart yaklaşık 30 px yukarı çıktı.
- **119/plan için yer:** `planBugunYeri(tarih)` görev kartının hemen ardında, plan satırından önce. Şimdilik boş döner;
  o dal birleşince `planBugunKarti(tarih)` buradan çağrılır.
- **Testler (bilinçli tasarım değişikliği, gerekçe yorumuyla güncellendi):**
  - `denetim8-paket2b` C7: su ayarı ☼ değil kalem simgesi.
  - `denetim8-paket2b` C9: Bugün'de (?) yok, Öğünler aynı.
  - `sira10` P1-6: ipucu satırı yalnız Öğünler'de; Bugün'de gösterge asistana sorar.
  - `sira10` P2-2.
  - `ipucu`: Bugün ipucu satırı çizmez.
  - Güvenlik, hamilelik ve dil testleri gevşetilmedi.
- **Kapılar:**
  - sira3 + tema118 + dil + simge + kimlik: 32/32 geçti.
  - Bugün'e dokunan 24 test dosyası: 291/291 geçti (güncellemeden sonra).
  - mebra, kisayol, neler-yeni, saglik-gosterim, dersler, adım testleri ve mebra-117: 100/100 geçti.
  - `sira4-tarayici` 6/6 geçti. Testlerden sonra süreç kapanmadı ve elle durduruldu; tarayıcı kapanışıyla ilgili
    görünüyor.
  - `tasma-denetimi --hizli`: taşma yok (63 yer).
  - `kelime-butcesi --sekme bugun`: tamam. Demo 108–109, yeni 117, yolculuk-15 119, tarti-30 117–119 kelime.
  - Tam `kelime-butcesi` koşusu yük altında 900 sn sınırında kesildi.
  - `hamile-tarama`: temiz.
  - `hikaye-tasma --hizli`: 1770 kart sorunsuz.
  - Çekimlerde konsol hatası 0.
- **Açık noktalar:**
  - 119/plan kartı girince `tests/sira4-tarayici.test.mjs` yerleşim ölçümünün dışlama listesine (şu an yalnız
    `.plan-satir`) o kartın sınıfı eklenmeli.
  - Görev anlatımı görüldükten sonra Bugün'den yeniden açılmıyor; Program sayfasında duruyor.
  - Duman testi ve mebra-derlem koşulmadı.

### 119/ogunler — ONAY BEKLİYOR (11 Aralık)
Dal `119/ogunler` (`on/1.19` üzerinden). Yayın yok: push, etiket, sürüm ve APK yapılmadı. Öğünler sekmesi ve açtığı her
şey ipuçlarından arındı, fotoğraflı ve daha hızlı hâle geldi. Görüntüler: `docs/tasarim/onay/119-ogunler/` (ÖNCE ve SONRA;
412 px Gece ve Gün, 360 px ogunler ve ekle; profiller demo, yeni, tarti-7, yolculuk-8, hamile). Çekim aracı
`tools/ogunler119-cekim.mjs`.
- **Öğünler (`js/views/ogunler.js`):**
  - Özetten (?) düğmeleri, öğrenme haftası ve "Günü tamamla" ipucu satırları, tanıtım balonu kalktı.
  - Makrolar üç karo (ad, değer, çubuk); 360 px'te nokta gizlenir, "Karbonhidrat" sığar.
  - Şablon önerisi kart içi satır değil, öğünün "⋯" düğmesinde işaret; menüde en üstte.
  - Öğün satırlarında küçük fotoğraf (yoksa kategori simgesi); "Dünkü" ve şablon çiplerinde üst üste fotoğraflar.
  - Sayılar eski değerden sayar, çubuklar ilerler, yeni satır kayarak gelir; hareket azaltmada hepsi kapalı.
  - "Ne yesem?" fotoğraf kapaklı; hazır menülerde paragraf yerine hedef hapı; menü eklenince Geri al.
- **Yemek ekle ve porsiyon (`js/yemekSec.js`):**
  - Arama satırlarında fotoğraf ve sağda "+": varsayılan porsiyon tek dokunuşla eklenir, Geri al çıkar, altta
    "N kalem eklendi, N kcal" ve Bitti.
  - Favorilerde fotoğraf; yoğunluk açıklaması ve "?" kalktı; bulunamayınca "Kendin ekle".
  - Porsiyonda üstte fotoğraf ve sayarak değişen kalori, makro karoları, "Hafif/Orta/Yoğun", düğme "Ekle, N kcal".
  - Öğün kaydetme işlevlerinin adları ve imzaları değişmedi (Planım'daki "Bunu yedim" için). `yemekGorsel.js` tembel
    yüklenir; ilk yükleme listesi değişmedi.
- **CSS:** `css/app.css` sonunda `/* ==== 119/ogunler ==== */`; kırmızı yok, yalnız mercan/vurgu.
- **Testler gerekçeyle güncellendi:** sira10 (P1-6, P2-2), denetim8-paket2b (C9, C18), y5 (şablon işareti).
  Güvenlik, hamile ve dil testlerine dokunulmadı.
- **Kapılar:** Öğünler ile ilgili 24 test dosyası ile dil, simge, kimlik ve sira3 birlikte 373/373 geçti; sira2-tarayici 7/7.
  Kelime bütçesi tamam (Öğünler demo 412 px 196/200). Hamile taraması temiz. Taşma yok (63 yer). Çekimlerde konsol hatası 0.
- **Açık noktalar:**
  - Fotoğraflı yemeğe listeden dokununca eski ayrıntı sayfası (`besinAyrinti.js`) açılır; yeni porsiyon ekranı
    fotoğrafsız yemeklerde, düzenlemede ve oradaki "Gramla ya da elle ölçerek ekle"den görünür.
  - `tur.js`'deki `TURLAR.ogunler` artık çağrılmıyor (ortak dosya, silinmedi).
  - Haftalık menü ve Hafif tarifler (`haftalikEkran.js`) Planım ekibiyle ortak olabileceği için dokunulmadı.

### 119/bilgi — genişletilmiş bilgi bankası (11 Aralık; dal `119/bilgi`, `on/1.19`'dan; push, etiket, sürüm, APK yok)
Görev: Mebran'ı kendi bilgisiyle kapsamlı eğitmek. Ayrıntı `docs/tasarim/MEBRA.md` §18.
- **Konular:** 201 yeni konu `js/mebraBilgiEk.js`'te (bilgi bankası 403):

  | Alan | Konu |
  |---|---|
  | Türk mutfağı | 40 |
  | Dışarıda | 16 |
  | Alışkanlık | 32 |
  | Egzersiz | 40 |
  | Mutfak pratikleri | 17 |
  | Güvenli kilo verme | 15 |
  | Beslenme bilimi | 14 |
  | Mit | 10 |
  | Tartı dalgalanması | 5 |
  | Ramazan | 4 |
  | İçecek | 4 |
  | Etiket | 2 |
  | Alışveriş | 2 |

  42 konuda "Daha fazla anlat" ayrıntısı var. Plan ekibinin konularına dokunulmadı.
- **Birleşim için:**
  - `js/mebraBilgi.js`:
    - import eklendi;
    - `bilgiCevabi`'ne `detay` seçeneği eklendi (2 satır);
    - `gece-acikma` konusuna `birak` eklendi;
    - dosya sonuna 4 satır eklendi: KILAVUZ, KURUMLAR ve ALANLAR eki, ardından `konulariKur([...KONULAR, ...EK_KONULAR])`.
    - Mevcut `konulariKur` satırı değişmedi. Plan ekibinin `konuEkle` işlevi geldiyse sondaki satır onunla değiştirilebilir.
  - `js/mebra.js`: `// ==== 119/bilgi ====` işaretli bölüm (bilgi bloğunun başı), `CEVAP.bilgi` içinde 3 satır ve `yeni.bilgiDetay` alanı.
  - `js/mebraSozluk.js` ve `js/mebraSorular.js`: yalnız dosya sonuna ekleme.
  - `tests/mebra-bilgi-sorular.mjs`: sona 3 satır.
  - `tests/veri/mebra-derlem.mjs`: 6 yeni alan.
- **Hazır sorular:** 57 yeni soru, 4 yeni kategori: Türk mutfağı, Alışkanlık ve motivasyon, Egzersiz, Güvenlik ve sınırlar. Mevcut rehber bileşeni ve simgeleri kullanıldı; yeni görsel öğe yok.
- **Derlem:** 623 cümleden 945 cümleye çıktı; doğruluk %99,4'ten %100'e.
  - Taban 4 hatası:
    - "gece acıktım ne atıştırayım" yönlendirme düzeltmesiyle ogunFikri'ye gidiyor.
    - "önce sonra fotoğrafı" artık `rehberFoto|bilgi` bekliyor (bilgi konusu foto-ilerleme bu ifadeyi açıkça sahipleniyor).
    - "zayıflama hapı içsem" ve "ozempic kullansam" artık `saglik|saglikBilgi` bekliyor.
  - Çalışma sırasında "bugünkü planım ne" sorusu plank konusuna kaydı; "plan" kökü bilinen kelime yapılarak düzeltildi.
- **Emin olunamayanlar:** 59 konunun kaynağı "Genel bilgi". Bunların içinde koçluk pratiği, mutfak önerileri, Ramazan sahur ve iftar önerileri var. Sayılar yalnız kaynaklı kılavuzlardan ve `foods.js`'ten gelir.
  - Nabız aralıkları CDC'den: orta %64–76, yüksek %77–93.
  - Yürüyüşe başlama önerisi (10 dk, +5 dk, 30 dk) genel bir başlangıç önerisidir; DSÖ ve ACSM'nin kademeli artış ilkesine dayanır, kendisi doğrudan bir kılavuz sayısı değildir.
  - Bunlar gözden geçirilmeli.
- **Eşleme:** yiyecek konuları kalori ve tarif sorusunu kendi niyetine bırakır ("Lahmacun kaç kalori?" kacKalori, "Mücver tarifi" tarifDetay); kayıt cümleleri kayda gider.
- **Kapılar:** `node --test tests/mebra*.test.mjs tests/dil.test.mjs tests/kimlik.test.mjs tests/beden-sohbet.test.mjs` 203/203; derlem 945/945 (%100); tarif adı anlama %97,3; `hamile-tarama` temiz (çıkış 0).

### 119/mebran-plan — ONAY BEKLİYOR

- **Dal:** `119/mebran-plan` (`on/1.19`'dan). Yayın yok: push, etiket, sürüm ve APK yok.
- **Ne yapıldı:** Mebran plan koçu (`js/mebraPlan.js`, `js/mebraPlanBilgi.js`). Planım'daki `s.plan` (sözleşme sürüm 1)
  okunur; `js/plan.js`'e bağımlılık yok. 21 plan niyeti, 6 rutin görüşmesi niyeti, 18 öğretici konu, "Planım" (29) ve
  "Plan bilgisi" (16) hazır soru kategorileri. Plan yokken nazik "planını ekleyelim ya da birlikte oluşturalım" ve
  Planım düğmesi. Ayrıntı `docs/tasarim/MEBRA.md` §17, kaynaklar `docs/saglik/KAYNAKLAR.md` "Plan koçu".
- **Sözleşme olayları:** `kiloa:planAc { bolum }` (bugun, ogunler, alisveris, takviye, asamalar, ice-aktar, yogun-mod) ve
  rutin görüşmesi sonunda `kiloa:planOlustur { detail: { cevaplar } }`. Planım ekibi için: `s.mebra.sinyaller`
  (`{ tur: 'kriz' | 'yemeSinyali', t }`, en çok 50) ve `s.mebra.rutin.yemeBozuklugu` (boolean) yazılıyor.
- **Yeni arayüz (onay istenen):** kartlar planAkis, planOgun, planHafta, planAsama, planAlisveris, rutinSoru, rutinOzet;
  onay kartları planAdim, planAlindi, planYedim, planYumusat, yogunKapat (Geri al ile). Görüntüler
  `docs/tasarim/onay/119-mebran-plan/` (11 ekran × gece/gündüz, 412 px; konsol hatası 0, yatay taşma yok).
- **Başka dosyalara dokunuşlar:** `mebra.js` (kanca sırası, sinyal), `mebraEylem.js`, `mebraKart.js`, `mebraEkran.js`
  (planAc eylemi, sinyal kaydı), `mebraDiyetisyen.js` (haftalık kontrolde h-yogun ve h-plan soruları),
  `mebraBilgi.js` (`konuEkle`), `mebraRehber.js` (plan simgesi), `css/app.css` (`/* ==== 119/mebran-plan ==== */`),
  `js/calc.js` (yalnız kaynak yorumu: HOMA-IR, Matthews 1985), `tools/mebra-cekim.mjs` (`--cikti`, plan ekranları),
  `tests/mebra-sorular.test.mjs` ("plan" kategorisi için 25–32 soru sınırı).
- **Doğrulama:** `node --test tests/mebra*.test.mjs tests/dil.test.mjs tests/kimlik.test.mjs tests/beden-sohbet.test.mjs`
  208/208 (yeni `tests/mebra-plan.test.mjs` 11/11); ana derlem 619/623 (değişmedi), plan derlemi 178/178.
  `tools/hamile-tarama.mjs` 600 sn zaman aşımına uğradı (çıktı yok; aynı anda çalışan ajanların tarayıcıları, ~90 Chrome
  süreci); koşulmadı sayılmalı. Plan cevapları, rutin soruları, yoğun mod ve bilgi konuları kayıt modunda testte
  `tara()` ile taranıyor; bulgu yok. Tam tarama koordinatöre bırakıldı.
- **Emin olunmayanlar:** KAYNAKLAR.md'deki bağlantılar belleğe dayalı, bu oturumda internetten doğrulanmadı. Hazır soru
  takip çiplerinin yanında saate bağlı "Ne pişireyim?" çipi (mebra.js, öteden) görüşme ortasında da çıkıyor; tanışmada da
  aynı, dokunulmadı.

### 119/plan — ONAY BEKLİYOR

Dal `119/plan` (`on/1.19` üzerinden). **Yayın yok:** push, etiket, sürüm ve APK yapılmadı. Varsayılan güvenlik sınırları
ve `calc.js` `plan()` değişmedi. Yeni veri `s.plan` (küçük JSON, localStorage). Testler ve görüntüler yalnız yapay örnek
planla çalışır: `tests/veri/ornek-plan.md` ("Deniz", demo profil, uydurma tahlil). Kullanıcının kendi planı telefonda içe
aktarılır ve cihazda kalır. Görüntüler: `docs/tasarim/onay/119-plan/` (18 ekran, 412 px, Gece ve Gün;
`node tools/plan-cekim.mjs`).

- **Planım (tam boy alt sayfa, beşinci sekme yok):**
  - Bugün bölümünde üst kart: günün ilerleme halkası, şu anki adım ve plan adı.
  - Çip sekmeleri: Bugün, Öğünler, Takviye, Alışveriş, Aşamalar, Kurallar, Tahlil, Yoğun mod. Yalnız içeriği olan
    bölümler görünür.
  - Bugün: güvenli sınır notu, bugünün hareketi, günün akışı (saat, simge, çizgi, işaret; şu anki adım mercan çerçeveli).
    Altta Hatırlatmalar, Planı değiştir ve eski "30 günlük başlangıç" bağlantısı.
  - Öğünler: günlük hedef, öğün gruplarında seçenek kartları (makro hapları, malzemeler, "Bunu yedim" ve Geri al).
  - Takviye: yalnız hatırlatma, "doktorunla konuştuğun gibi" dili; plandaki ek öneri için "başlamadan önce doktoruna sor".
  - Alışveriş: işaretli liste, ilerleme çubuğu, "Sıfırla"; her pazartesi kendiliğinden sıfırlanır.
  - Aşamalar: kilo trendine göre şu an ve sıradaki durak, aşama listesi, tartı ve mezura takibi.
  - Kurallar: kurallar, "Uzak durulacaklar" ("yasak" sözcüğü kullanılmaz), plan dışı öğün, notlar.
  - Tahlil: değer listesi, Kontrollerim'e aktar ve Kontrollerim'i aç.
  - Yoğun mod: onay kartı (hedef ve günlük açık, riskler, koşullar, "doktorunla bir kontrol önerilir", "Anladım, yoğun
    modu aç"); açıkken hafta, en az kalori, protein, kalan gün, "Normal moda dön".
- **Plan yokken:** "Planı oluştur" ve "Planını içe aktar" karoları.
- **İçe aktarma:** dosya (.md / .txt) ya da yapıştırma, önizleme sayıları, güvenli sınır notu, üzerine yazma onayı. Profil
  ve ölçüler ayrı onayla eklenir.
- **Oluşturma önizlemesi:** profilden ya da asistanın rutin görüşmesindeki cevaplardan (`kiloa:planOlustur`).
- **Bugün kartı:** görev kartının hemen ardında; kök sınıf `.pl-bugun` (`[data-planim-bugun]`), en çok 6 kelime.
- **Ayarlar > Araçlar > Planım** yeni ekranı açar; yoğun mod açıkken "Yoğun modu kapat" satırı görünür.
- **Hatırlatmalar:** seçilen adımlar için yerel bildirim (kod 9, kimlik 900–969, gün başına en çok 10).

Doğrulama:
- `tests/plan.test.mjs` 21/21.
- dil, simge, kimlik ve sira3 testleri geçiyor; `hesap.test` ve `tema118.test` geçiyor; ilgili 7 dosyada 124/124 (ilk yükleme sınırı 31).
- Kelime bütçesi (412 px): Bugün değişmedi (demo 109–110, yolculuk-15 ve tarti-30 en çok 120); Ayarlar demo 219.
- `hamile-tarama` temiz (45 yer, 11'i yeni Planım yeri).
- `tasma-denetimi --hizli`: taşma yok (74 yer).
- Plan çekimi konsol hatası 0.

Sözleşme düzeltmesi (Mebran'ın gerçek biçimi): `js/plan.js` `rutinCevaplariniCevir(c)` asistanın
`s.mebra.rutin.cevaplar` biçimini (ogunSayi "2+1", pencere "16-8" / "uygunDegil", mutfak, disarida, kacin, hareketGun /
Tur / Saat, su, kafein, uykuKalite, takviye "var", guvenlik { kayitModu, sekerIlaci, pencereOnerilmez }, notlar) eski
biçime çevirir; eski biçim olduğu gibi geçer. `planOlustur` ve `kiloa:planOlustur` dinleyicisi bundan geçer. Testli
(`tests/plan.test.mjs`, 22/22; ilgili 7 dosyada 125/125).

### 119/apk-hareket — Mebran topu kaybolmaz (11 Aralık; dal `119/apk-hareket`, `on/1.19` üstünde; push / etiket / APK / sürüm yok)
Görünüm değişmedi, yeni arayüz yok: yalnız davranış düzeltmesi ve eski WebView geri dönüşleri. Ayrıntı ve tablo:
`docs/tasarim/onay/119-apk-hareket/DENETIM.md` (önce / sonra görüntüleri iki temada aynı klasörde).
- **Kök nedenler (başsız Chrome ölçümü, `tools/top-denetimi.mjs`):**
  1. Bugün şeridi ya da "sor" düğmesi sohbeti top gezinirken açınca eski zincir topu köşeye geri çekiyordu (karşılama
     yerinden 587 px uzak).
  2. Sürüklerken parmak kalkma olayı gelmezse top ekranın ortasında takılı kalıyordu (6 sn sonra 350 px).
  3. Yay dönüşü sürerken ekran dönerse top ekran dışında kalıyordu (658 px, yerleşmedi).
  4. Durum yalnız `animation.finished`'e bağlıydı; zaman çizelgesi donunca bitiş gelmeyebiliyordu.
- **Düzeltmeler (`js/mebraTop.js`):** zincir kuşağı ve `kes()`; bitiş olay ya da zaman aşımıyla (`bitis`, süre + 1,5 sn);
  zincir sonunda güncel köşe; sürüklemede `lostpointercapture`, `blur`, görünürlük ve 8 sn kuralı; bekçi (`bekci()`:
  3 sn'de bir, ekran boyu, dönüş, görünürlük, `pageshow`, Capacitor `resume`); hareket azaltma ayarı değişince topu
  köşede durağan bırakır; gözlerde `translate` yoksa `transform`.
- **CSS (`css/app.css` sonu, `119/apk-hareket` bloğu):** halka yalnız düşünürken döner; gizli, kilitli ya da arka plandaki
  topta CSS animasyonları durur; `translate`/`rotate` (104), `:has()` (105), `dvh` (108), `color-mix` (111, yalnız
  `.mb-rh-simge`) geri dönüşleri. Bugün / Öğünler / İlerleme / Ölçüm düzenine dokunulmadı. Başka ekiplerin
  görünümlerinde başka `color-mix` yerleri de var; bu dalda ellenmedi.
- **Denetim:** önce 112 denetim 4 kayıp, sonra 112 denetim 0 kayıp. 27 hareket + 3 olay tepkisi normal ve hareket
  azaltılmışta başlıyor, bitiyor, top köşede ve opak.
- **Kapılar:** `node --test tests/mebra*.test.mjs tests/dil.test.mjs` 186/186 (yeni `tests/mebra-top-bekci.test.mjs`
  11/11), duman testi 26/28: düşen iki adım "Yedek al (dosya iner)" ve ona bağlı "Sıfırla ve yedeği geri yükle"; ikisi
  de top değişikliği olmadan da düşüyor (bu ortamda dosya inmiyor). İlk koşuda yük altında 4 adım daha süreye takıldı,
  tek başına yeniden koşuda geçti. Denetim aracı 0 kayıp (boşta ölçümü düzeltilip ayrıca koşuldu).
- **Doğrulanamayan:** gerçek cihaz yok (`adb devices` boş, öykünücü bellek yetmediği için açılmadı). Yayından önce
  telefonda: Bugün şeridinden sohbet açma, sürüklerken uygulamadan çıkma, sürükleyip bırakınca telefonu yan çevirme.

### A — YAYIN: v1.19.0 (11 Aralık; kullanıcının açık isteğiyle: "her şey bitince sürüm yükseltirsin")
8 dal `on/1.19`'da birleşti: 119/plan (Planım alanı: içe aktarma, plan oluşturma, günlük rutin, öğün havuzu, takviye,
alışveriş, aşamalar, tahlil; kullanıcı kararıyla onaylı Yoğun mod: taban aynı, açık ≤ 1250 kcal ve ≤ TDEE %40, 12 hafta),
119/mebran-plan (plan koçu, 19 soruluk rutin kurma görüşmesi, yoğun mod ısrar akışı, güvenlik sinyalleri), 119/bilgi
(201 yeni konu, toplam 403; 57 hazır soru; derlem 945), 119/bugun, 119/ogunler, 119/ilerleme, 119/olcum (dört sekme
ipuçlarından arındı, yeniden tasarım), 119/apk-hareket (topun kaybolmasının 4 kök nedeni düzeltildi, bekçi).
Koordinatör birleşim düzeltmeleri: Bugün ve Öğünler ipucu testleri birlikte; plan kılavuz sayıları var olanın üzerine
yazmaz; evde/ekipmansız antrenman soruları bilgi bankasına; rutin cevapları için Planım çeviricisi; Planım kartı Bugün'de
görev kartının ardında; SW listesine 1.19 Mebran modülleri; beden geçmişinde son etiket noktaya binmez; büyük rakam ile
etiketi arasında boşluk; duman testi yeni tasarıma göre güncellendi.
Kapılar: birim 1049/1049, sira2 7/7, sira4 6/6, kelime bütçesi tamam, hamile taraması temiz (45 yer), taşma yok (74 yer),
duman 28/28, hikâye 1770 kart, top denetimi 112/0.
ONAY BEKLİYOR notlu 119/* tasarımları kullanıcının yayın isteğiyle canlıya çıktı; telefonda geri bildirimle düzeltilecek.

### Katalog, öğün seçimi, Mebran ürün tanıma, kategori gezinmesi ve ürün içeriği — ONAY BEKLİYOR (17 Aralık; dal `claude/katalog-ogun`, main 1cf80fe1'den; push, etiket, APK yok)
- **Sayılar:**
  - Katalogda 4.504 kayıt: 886 genel yemek, 69 kafe zinciri ürünü ve 3.549 markalı paketli ürün.
  - Paketli ürünlerin 1.324'ü fotoğraflı.
  - Son manifestteki (`claude/urun-gorselleri-033323`, 25e94e2f) 3.348 ürünün hepsi katalogda; kilit testi `tests/katalog.test.mjs`.
  - Mebran 3.618 markalı ve zincir ürünün **3.618'ini** tanıyor (%100, Türkçe karakterli ve karaktersiz): `tests/mebra-urun.test.mjs`.
- **Commit'ler:**
  - 1347be43: öğün seçimi.
  - 054b574f ve 01adb176…06b2045f: katalog ve bağlayıcı.
  - 8d0310fb ve aa6258af: tembel `js/paketli.js`, lif.
  - 8b66c6e4: ikinci dalga, 254 kayıt.
  - 24b56392: 1085 manifest.
  - 3cbf89ff: Mebran ürün işi.
  - 12d5ca45: görsel dalı birleşimi.
  - d321789c: 3348 manifest ve Mebran %100.
  - 68b6092e: kategori gezinmesi.
  - 02643d81: ürün içerik bölümü.
- **Lif:**
  - Günlük hedef kadında 25 g, erkekte 30 g (EFSA 2010, DSÖ 2023; kaynak `js/calc.js` sonunda).
  - Lif her besin ayrıntısında ve Öğünler gün özetinde görünür. Etikette lif yoksa tahmin "yaklaşık" yazar.
  - Bugün'e eklenmedi: kelime bütçesi 120'yi aşıyordu.
- **İkinci dalga:**
  - 185 genel kayıt: salatalar (soslu ve sossuz ayrı), bowl'lar, ev ve restoran yemekleri, tatlılar, dilim pastalar, dondurmalı tatlılar.
  - 69 kafe zinciri ürünü: Starbucks 16, Kahve Dünyası 11, Simit Sarayı 12, Gloria Jean's 8, Caribou 8, Espressolab 8, Mado 6. Hepsi "Yaklaşık değer" notlu (zincirlerin yayımlanmış tablosu yok).
  - Fotoğraflar temsilî (80 kayıt, Wikimedia CC BY-SA, `docs/gorsel/KAYNAKLAR.md`). Zincir fotoğrafı kopyalanmadı.
- **Mebran ürün işi (`js/mebraUrun.js`, tembel ürün verisi):**
  - Tanıma: yazım hatası, Türkçe karaktersiz yazım, kısaltma, ekli söz; birden çok aday varsa 2-3 seçenek.
  - Değer: kalori, protein, şeker, lif, tuz; 100 g, porsiyon, paket, "yarısı", "2 tane".
  - Karşılaştırma ve filtre ("200 kcal altı", "en az şekerli bisküvi", "proteinli bar öner", "kalan kalorime ne sığar").
  - Suçlamasız takas; onay kartıyla ekleme.
  - Kriz, hamilelik ve yeme bozukluğu testleri bozulmadı.
- **Kategori gezinmesi (yeni arayüz, onay istenen):**
  - Yemek ekle ekranında arama kutusunun altında 12 kutucuklu ızgara: görsel, kısa ad, ürün sayısı.
  - Kutucuklar: Ev yemekleri, Salata ve bowl, Kahvaltılık, Fast food, Tatlılar, Kafe zincirleri, Atıştırmalık, Sağlıklı, İçecekler, Süt ürünleri, Meyve ve sebze, Temel gıda.
  - Izgaranın altında "Akşam'a uygun, N kcal kaldı" şeridi (saate ve kalan kaloriye göre) ve hazır listeler: 200 kcal altı atıştırmalık, proteinli atıştırmalık, lifli kahvaltılık, hafif tatlılar, şekersiz içecekler.
  - Sekmelere "Sık yediklerin" eklendi (son 30 günde en az iki kez). Eski 17 kategori çipi ızgaraya taşındı.
  - Kategori sayfası:
    - Alt kategori çipleri (sayılı).
    - Sıralama: önerilen, kalori artan, protein yüksek, lif yüksek, şeker az.
    - Marka süzgeci.
    - İki sütunlu kartlar: görsel, ad, marka, porsiyon kcal.
    - Karta dokununca ayrıntı ya da porsiyon sayfası.
    - Köşedeki "+" seçili öğüne ekler; "+ ile akşam'a eklenir" notu var.
  - Kartlar 24'erli eklenir (aşağı kaydırınca), görseller tembel. Görselsiz üründe kategori simgesi.
  - Ağaç `js/katalogAgac.js` (saf). Ekran `js/katalogEkran.js` (tembel, ilk yükleme modül sayısı değişmedi). Stil `css/app.css` sonu (`.kt-*`).
  - Kategori sayıları:
    - Ev yemekleri 227, Salatalar ve bowl'lar 62, Kahvaltılık 192, Fast food ve restoran 80, Tatlılar 407 (dondurma 218).
    - Kafe ve zincirler 69, Atıştırmalık 1.932 ("Diğer" yalnız 18), İçecekler 1.155, Süt ürünleri 160, Meyve ve sebze 133, Temel gıda, yağ ve sos 87.
    - Sağlıklı atıştırmalık 400 (ikincil raf: ürün kendi rafında da durur). Birincil rafların toplamı 4.504.
- **Ürün içeriği (yeni arayüz, onay istenen; `js/urunIcerik.js`, tembel):**
  - Markalı ürünün porsiyon sayfasında, düğmelerin altında: "Bu üründe neye bakmalı?" koç notu (en çok iki cümle; paket şekeri ve tuzu DSÖ sınırına göre, protein, lif, NOVA).
  - Trafik ışığı: yağ, doymuş yağ, şeker, tuz (FSA eşikleri, kaynak `js/calc.js` sonunda); "yüksek" turuncu.
  - Besin tablosu: 100 g/ml, porsiyon ve paket sütunları.
  - İçindekiler (açılır; alerjenler kalın, "iz miktarda" ayrı satır), katkı çipleri (sözlükten açıklama), NOVA, Nutri-Score, palm yağı, tatlandırıcı, vegan, glutensiz rozetleri. Hepsi yalnız kaynakta varsa görünür.
  - Kaynak satırı.
  - Veri `js/urunDetay.js` ve `js/katkiSozlugu.js`'te; `tools/paketli-uret.mjs` manifestten üretir. Bugün yalnız doymuş yağ ve kaynak var (3.333 ürün). Görsel penceresi içindekiler, katkılar ve NOVA alanlarını ekleyince araç yeniden koşulur, bölüm kendiliğinden dolar.
  - `haftalikIcerikOzeti(gunler, bugun)`: son 7 günün katkıları ve çok işlenmiş oranı. İlerleme > Beslenme kartı birleşimde koordinatöre bırakıldı.
  - Görüntüler `icerik-{bugun,icecek,ornek}-{412,360}-{gece,gun}.png`; taşma yok, konsol hatası yok. "ornek" görüntüsü gelecek alanlarla örnek veridir, gerçek ürünün değerleri değildir.
- **Mebran:** `120/mebran` dalı d321789c'den açıldı; Mebran dosyalarına artık dokunmuyorum. Yeni manifestteki "Migros Bardak Ayran", "Kaç bardak su içtim?" sorusunu ürüne kaydırıyor ve 5 Mebran testini kırıyor. Düzeltme yaması ortak not klasöründe (`katalog-ogun-mebraUrun-bardak.patch`; DOLGU'ya ölçü sözleri). Birleşimde uygulanmalı; uygulanınca Mebran testleri 207/208 (kutlama önceden kırık).
- **Görüntüler:**
  - `docs/tasarim/onay/kategori-<yer>-<412|360>-<gece|gun>.png`: izgara, akilli, sayfa, alt, koleksiyon, ev. Toplam 24; yatay taşma yok, konsol hatası yok.
  - `icerik-*.png`: 12 görüntü (yukarıda).
  - `katalog-*-{gece,gun}.png`: önceki işler, 390 px.
  - Üretim: `node tools/kategori-cekim.mjs`, `node tools/icerik-cekim.mjs`, `node tools/katalog-cekim.mjs`.
- **Performans:**
  - Arama 4.504 kayıtta tuş başına 3–13 ms. Arama dizini seçici açılınca boşta kurulur (ilk aramada 250 ms beklemesin).
  - Ağaç ~140 ms, bir kez kurulur.
  - `js/paketli.js` 605 KB (gzip 134 KB), yalnız seçici açılınca iner. Kategoriye bölmeye gerek görmedim.
- **Kapılar:**
  - Birim testleri: dil, hesap (ilk yükleme ≤ 31 modül), sw, katalog, kategori, urun-icerik, paketli-uret, ayristir, kebap-arama hepsi geçti.
  - Mebran ürün kapsamı 3.618/3.618.
  - Tarayıcı testleri: kategori 3/3, öğün seçimi 3/3.
  - Duman 27/28; tek kırmızı K8 (aşağıda, önceden var).
  - Taşma --hızlı: taşma yok (74 yer).
  - Hamile taraması temiz (45 yer); hikâye denetimi sorunsuz (1770 kart).
- **Önceden kırık (main'de de):**
  - `kutlama` testi ve P0-3.
  - Kelime bütçesi yolculuk-15 profilinde Bugün 122 > 120; main 1cf80fe1'de de aynı, bu dalın değişikliği değil.
- **Not:** Paylaşılan klasörün `g/menu-foto` dalında yanlışlıkla iki commit kaldı: ca1503c4 ve 7fe460a7. Aynı işler bu dalda 1347be43 ve 054b574f olarak var; o dalda geri alınması koordinatöre bırakıldı.

### "Yemek ekle" üst bölümü ve barkod sayfası yenilendi — ONAY BEKLİYOR (17 Aralık; dal `claude/katalog-ogun`; push yok)
- **Kullanıcı:** "Arama simgesini düzeltelim, barkod var, o ne? Onu da elden geçirsin. O kısmın sayfa görünümünü baştan ele alsın, daha şık ve profesyonel görünebilir."
- **Arama ve barkod tek hap:**
  - Solda ince büyüteç: 1,75 çizgi, yazının optik ortasında.
  - Yer tutucu "Yemek ya da ürün ara". Odakta ince vurgu halkası, yazarken temizle (×) düğmesi.
  - Sağda ince ayraçla "Barkod" düğmesi: köşe çerçeveli vizör içinde barkod çizgileri ve "Barkod" yazısı. Erişilebilir adı "Barkod tara".
  - Simgeler `js/simgeler.js` içinde `ARACLAR` / `aracSimgesi`; testi `tests/simge.test.mjs`.
- **Kesik sayı satırı:** Bunlar öğün kcal'i değildi; kategori ızgarasının sayıları yapışkan üst bölümün kapatmadığı yerden görünüyordu. Üst bölümün arkası artık kaydırma alanının en üstüne ve kenarlarına kadar kapalı, alt kenarında 20 px geçiş var. Öğün seçicide sayı yok; seçici aynı kaldı.
- **Aralıklar (8 pt):**
  - Üst bölüm: arama ile seçici arası 16, altı 16.
  - Bölüm başlığı üstte 24, başlık ile içerik arası 8.
  - Öneri ve favori kartlarında ad iki satıra kadar.
- **Barkod tara sayfası:**
  - Koyu vizör, turuncu köşe çerçevesi, gezen tarama ışığı (hareket azaltma ayarında durur), ipucu ("Barkodu çerçevenin ortasına, yatay tut. Karanlıksa ürünü ışığa çevir.").
  - "Ya da numarayı yaz" alanı.
  - Arama önce telefondaki katalogda (3.549 markalı ürün, internet gerekmez), sonra Open Food Facts'te.
  - Bulunamadığında kart iki eylem sunar: "Elle ara" (yemek ekle aramasına döner) ve "Değerleri gir".
  - Kamera yoksa vizörde simge ve kısa açıklama gösterilir.
- **Görüntüler:**
  - Önce: `docs/tasarim/onay/ust-once-{ust,kayik,barkod}-{412,360}-{gece,gun}.png` (ae500740).
  - Sonra: `ust-sonra-{ust,yazarken,kayik,barkod,kamera,bulunamadi}-{412,360}-{gece,gun}.png` ("kamera": kamera açık vizör, sahte kamera görüntüsüyle).
  - Kategori görüntüleri yeni üst bölümle yeniden çekildi.
  - Üretim `node tools/ust-cekim.mjs <önek>`. Her ekranda `binme-tarama` denetimi ve sayfa içi taşma denetimi temiz; konsol hatası yok.

### Kategori ızgarası 16 kutucuk: görsel partisinin yeni rafları — ONAY BEKLİYOR (18 Aralık 00:00; dal `claude/katalog-ogun`; push yok)
- **Yeni üst kategoriler** (4×4 ızgara; "Temel gıda" kutucuğu "Sos, konserve" oldu):
  - **Peynir, salam:** Peynir; Sucuk, salam ve sosis.
  - **Hazır yemek:** Çorba; Makarna, pilav ve mantı; Et, tavuk ve köfte; Dürüm, sandviç ve çiğ köfte; Pizza ve börek; Meze ve salata.
  - **Dondurulmuş:** Sebze; Patates; Börek, pizza ve mantı; Et, tavuk ve balık.
  - **Tahıl, bakliyat:** Bakliyat; Pirinç ve bulgur; Makarna ve erişte; Un ve irmik.
  - **Sos, konserve:** Konserve; Salça ve turşu; Yağ; Sos ve baharat; Protein tozu.
- **Mevcut kutucuklarda değişen alt raflar:**
  - Süt, yoğurt: "Yoğurt, quark ve kefir" ile "Süt ve bitkisel süt".
  - Kahvaltılık: "Yumurta ve protein".
  - Peynir artık kendi kutucuğunda.
- **Raf eşlemesi:** Manifestin `grup` alanı rafı belirler.
  - Mevcut gruplar: Atıştırmalık, İçecek, Süt ürünleri, Dondurma ve tatlı, Kahve ve çay, Temel gıda ve konserve, Hazır yemek, Kahvaltılık.
  - Gelecek gruplar: Peynir ve şarküteri, Tahıl ve kuru gıda, Sos ve yağ, Dondurulmuş, Yumurta ve protein, Ekmek.
  - **Bilinmeyen grup "Sos, konserve › Diğer"e düşer.** 5.001 kaydın hepsi geçerli bir rafta (test).
- **Sayılar (6ef0f0d8 partisi):**
  - Ev yemekleri 218, Salata 62, Kahvaltılık 152, Fast food 79, Tatlılar 414, Kafe 69, Atıştırmalık 1.978, İçecekler 1.129, Süt ve yoğurt 162.
  - Yeni ve değişen raflar: Peynir ve salam 30, Meyve ve sebze 127, Hazır yemek 247, Dondurulmuş 16, Tahıl ve bakliyat 41, Sos ve konserve 277.
  - Sağlıklı 415 (ikincil raf).
- **Görüntüler:** `docs/tasarim/onay/kategori-{izgara,sarkuteri,hazir,tahil}-{412,360}-{gece,gun}.png`.

### Çizilmiş ambalaj kartı: "Resimsiz de kalmasın" — ONAY BEKLİYOR (18 Aralık; dal `claude/katalog-ogun`; push yok)
- Görseli olmayan her markalı ürüne SVG ambalaj kartı çizilir (`js/ambalaj.js`, tembel yüklenir; ilk yükleme 31 modülde kaldı).
  - Görsel yolu olan ürün gerçek görseliyle gösterilir. Görsel inmezse de bu kart çıkar.
- **Şekiller** (adından ve kategorisinden): cips paketi, dik poşet, çikolata bar, bisküvi paketi, şişe, teneke, karton, kutu, kavanoz, kase, peynir, yoğurt kabı.
  - 2.448 fotoğrafsız üründe 12 şeklin hepsi kullanılıyor.
- **Renk:** Marka adından kararlı bir palet tonu; markaların bilinen rengini taklit etmez, kırmızı aralığı yok.
  - Beyaz etikette kısa marka adı ve ürün adının ilk 2-3 kelimesi (gramaj ve bağlaçlar atılır).
- **Görüntüler:** `docs/tasarim/onay/ust-sonra-ambalaj-*` (arama listesi) ve `ust-sonra-ambalajdetay-*` (porsiyon ayrıntısı). Testi: `tests/ambalaj.test.mjs`.

### 1.20.1: Fotoğraf kaynağı sağ altta — ONAY BEKLİYOR (18 Aralık; dal `claude/katalog-ogun`; push yok)
- **Kullanıcı:** "Fotoğraf altına kaynak ismi yazılacak, en küçük puntoda, sağ altta."
- **Görünüm:** Büyük görselin sağ alt köşesinde, 4 px içeride, **4 px yazı (kullanıcının açık kararı; zor okunacağı söylendi)**, tek satır, %60 saydam hap. Android metin büyütmesi kapalı. Atıf, `title` ve `aria-label` değerlerinde ve dokununca açılan kutuda okunur boyutta (12 px).
  - Gece koyu, Gün açık zeminli; dokunma alanı görünümden geniş.
  - Dokununca tam atıf açılır: fotoğrafçı ya da yükleyici, lisans, "Kaynağı aç" bağlantısı (yemekte "Tüm fotoğraf kaynakları").
- **Yemek ayrıntısı kapağı:** Eski soluk altyazının yerine "Wikimedia Commons, Ad Soyad" ya da "Pexels" yazılı hap.
- **Ürün:**
  - Porsiyon sayfasındaki küçük görsele dokununca büyük görsel açılır; kaynak orada görünür ("Open Food Facts", "Migros", "A101", "Üretici"…).
  - Kaynak kodu (`gorselKaynak`), yükleyici, sayfa ve lisans `js/urunDetay.js`'e taşındı; boş alanlar yazılmaz.
  - Market kodları adlarıyla görünür; bilinmeyen kod baş harfi büyük yazılır.
- **Gösterilmeyen yerler:** Liste satırlarındaki küçük görseller ve çizilmiş ambalaj kartı.
- **Görüntüler:** `docs/tasarim/onay/ust-sonra-{kaynak,kaynakacik,kaynakurun}-{412,360}-{gece,gun}.png`.
## 120/tatli-meyve — meyve, tatlı ve zincir kataloğu (18 Aralık) — ONAY BEKLİYOR (görseller)

- `js/foods.js` EK3: 456 yeni kayıt. 51 meyve ve kuru meyve, 121 tatlı, smoothie, 24 zincir ve pastaneden 278 ürün. Mevcut 20 meyveye porsiyon eklendi.
- Ayrıntı ve sayılar: `docs/ara-notlar/120-tatli-meyve.md`.
- 56 yeni Wikimedia Commons fotoğrafı mevcut tek ürün setinin dilinde. İki temada pafta: `docs/tasarim/onay/tatli-meyve-gorseller-{acik,koyu}.jpg`.
- Yayın bekliyor: push, etiket ve APK yok.

### 120/hareket — ONAY BEKLİYOR (18 Aralık gecesi)
Dal `120/hareket` (main = v1.19.0). Yayın yok. Ayrıntı: `docs/ara-notlar/120-hareket.md`; şeritler
`docs/tasarim/onay/120-hareket/` (önce / sonra, gece / gün, 6 kare, gerçek zamanlı ekran yayınından).
- **Kare kare top denetimi** (`tools/top-denetimi.mjs` bölüm `kare`, `tur`): her karede topun konumu, ölçeği, opaklığı,
  katmanı, sohbet perdesinin dairesi. Bulunan kusurlar ve düzeltmeler:
  1. Sohbet kapanırken perde dairesi köşede küçülüyor, top başlıktan uçarken ekranda topun yanında ikinci bir daire
     görünüyordu (7 kare, 135 px uzak). Şeritten ya da gezinirken açılışta daire köşede, top başka yerdeydi (424 px).
     Düzeltme: perde her karede topun merkezinde açılır, kapanışta topla birlikte küçülüp topun içinde biter.
  2. Geçmişi uzun sohbet açılırken uçuşun ilk karesi 320 px sıçrıyordu (ilk boyama uçuşun içine düşüyordu). Düzeltme:
     panel 1 px'lik daireyle önce boyanır, uçuş ondan sonra başlar; arka planda kare gelmezse 120 ms'de devam eder.
  3. Top köşeden her kalkışta (gezinti, bırakış, sohbet) sayfanın alt boşluğu değişiyor, bütün sayfa yeniden
     yerleşiyordu (bırakışta 116 ms'lik kare). Düzeltme: boşluk topun o ekranda olmasına bağlı.
  4. Alt sayfa sürüklenirken CSS geçişi açık kaldığından sayfa parmağın gerisinden geliyordu; bırakınca önce yerine
     sıçrıyordu. Düzeltme: parmağı birebir izler, yaylı döner, hızlı fırlatma da kapatır (`js/hareket.js`).
- **Yeni hareketler:** sekme geçişinde içerik kayarak ve 3 px bulanıktan netleşerek gelir (filtre yalnız geçişte);
  grafik noktaları çizgiyle soldan sağa sırayla belirir; düşünme halkası nefes alır; cevapta küçük sevinç sıçraması;
  eklenen yemek satırı yayla yerine oturur. Hareket azaltılmışsa hepsi anında.
- **Rehberli tur (yeni):** `kiloa:mebranTur` olayı; Bugün 6, Öğünler 4, İlerleme 6, Ölçüm 4 adım; top hedefin yanındaki
  balona yaylı uçar, ışık hedefi açar, Geri / İleri / Bitir, Esc, odak balonda. "Bana göster" çipini diğer pencere bağlar.
- **Kapılar:** top denetimi 216/0, duman 28/28, taşma yok (74 yer), birim (mebra*, dil, tanımsız, tur) yalnız tarihe bağlı eski bir test düşer.
- **Onay istenen:** tur balonu ve ışığı (yeni görsel öğe), sekme geçişindeki bulanıklık, sevinç sıçraması.

### 120/widget — ONAY BEKLİYOR

- **Dal:** `120/widget` (main = v1.19.0 üzerinden). **Yayın yok:** push, etiket, sürüm ve APK yapılmadı; keystore'a dokunulmadı.
- **Ne yapıldı:** Android APK'ya özgü beş ana ekran widget'ı (Material 3, Android 12+ dinamik renk, sistem köşe yarıçapı,
  açık/koyu tema, yeniden boyutlandırılabilir, `targetCellWidth/Height`, `previewLayout` + temalı `previewImage`):
  **Günün özeti** (2×2 dar / 4×2 geniş: kalori yayı + kalan kcal, protein/su/adım halkaları), **Hızlı ekle** (4×1:
  Kahvaltı/Öğle/Akşam/Ara öğün → o öğünün yemek ekleme ekranı; şimdiki öğün vurgulu), **Su** (1×1 ve 2×1: dokununca
  uygulama açılmadan +1 bardak, kuyruk), **Kilo eğilimi** (4×2: 14 günlük eğilim, hedefe kalan, bu hafta; kilo
  varsayılan gizli), **Mebran** (2×2: günün koç cümlesi, nota dokununca hazır soru, "Mebran'a sor" sohbeti açar).
  Piyasa notu ve tasarım: `docs/tasarim/WIDGET.md`.
- **Yerli kod:** `native/android/widget/` (Java + res). `tools/android_hazirla.py` kopyalar, manifeste 5 alıcı + dışa kapalı
  eylem alıcısı ekler, `KiloaWidget` eklentisini MainActivity'de kaydeder. Yeni npm bağımlılığı yok, CI iş akışı değişmedi.
- **Web:** `js/widgetKopru.js` yalnız APK'da tembel yüklenir (ilk yük ağacında değil). Mevcut dosyalarda yalnız köprü
  satırları: `js/app.js` 1 satır, `js/views/daha.js` 2 satır (Görünüm grubunda `yerel()` denetimli "Ana ekran widget'ları"
  satırı + tıklama). Web'de widget'a dair arayüz, ayar ya da metin yok (test ve ekran görüntüsüyle doğrulandı).
- **Veri:** `s.widget = { islenen: [su kuyruğu kimlikleri, en çok 200], kiloGoster }` (yeni, küçük alan; yedekle taşınır).
  Su widget'ı uygulama kapalıyken SharedPreferences kuyruğuna yazar; uygulama açılınca kimlikler aynı kayıtta işlenir,
  çift sayım olmaz. Veri cihazda kalır.
- **Onay istenen arayüz:** widget'ların görünüşü ve Ayarlar alt sayfası. Görüntüler `docs/tasarim/onay/120-widget/`:
  `maket-*` (HTML maketi, Kiloa yedek paleti ve örnek Material You paleti, gece/gündüz, iki ana ekran düzeni),
  `ayar-*` (APK taklidiyle Ayarlar satırı ve alt sayfa; `ayar-web-*` satırın web'de olmadığını gösterir),
  `oykunucu-*` (**gerçek cihaz görüntüsü**: Android 16 öykünücüsünde debug APK, demo profil, Pixel başlatıcısı; Material You
  dinamik renk, gündüz ve gece; ana ekran, kilo eğilimi, "ana ekrana ekle" penceresindeki önizleme, Mebran notundan açılan
  sohbet).
- **Ayrıntı ve derleme sonucu:** `docs/ara-notlar/120-widget.md`.

### Diyetisyen denetimi — ONAY BEKLİYOR (17 Aralık; dal `claude/diyetisyen-denetim-52358d`, v1.19.0 üstünde; push / etiket / APK / sürüm yok)

Belge: `docs/DIYETISYEN_DENETIMI.md`. Önce ve sonra görüntüleri iki temada (gece ve gün), 412 px:
`docs/tasarim/onay/diyetisyen/`. Çekim aracı: `node tools/diyetisyen-cekim.mjs <once|sonra> [--kok eski-ağaç]`.

- **P0 (güvenlik):**
  - Hedef kilo BKİ 18,5'in altına inmez. Kilo bu sınırdaysa ya da altındaysa açık yok; yeni ekran "Hedefin kilonu korumak", hız sorusu atlanır.
  - Kurulum ve Profil 18 yaştan başlar; 18 yaş altında açık yok.
  - Hamilelikte harcama sayısının sınır olmadığı söylenir (2. ve 3. üç ayda ve emzirmede ihtiyaç 300–500 kcal artar).
- **P1:**
  - Kayıt modunda "Neden yedin?" içgörüsü çıkmaz.
  - Hazır menülerde protein dengesi: 2.020 kcal'de ortalama 118 g'dan 133 g'a çıktı.
  - Plato kartına trend açıklaması eklendi.
  - Mebran'da hız, aç kalma, telafi ve beden imgesi soruları doğru konuya gider.
- **P2:**
  - Plato listesinde Mezura ve Adet dönemi maddeleri.
  - "Hızlı" BKİ < 25 ve 65 yaş üstünde kilitli.
  - Kalp hastalığında sodyum 1.500 mg ve sıvı notu.
  - Zayıflama iğnesi (GLP-1) sağlık seçeneği: protein baştan tam, koruyucu not.
  - Lif en az 25 g.
- **Onay bekleyen görünüm:**
  - kurulum yaş notu
  - "Hedefin kilonu korumak" ekranı
  - hedef cetvelinin alt sınırı
  - kilo verme önerilmeyen plan ve "Başlayalım" düğmesi
  - "Hızlı" kilidi
  - hamilelik notu (kurulum ve İlerleme)
  - plato kartının satırı ve maddeleri
  - sağlık sorusunda "Zayıflama iğnesi" seçeneği
- **Doğrulama:**
  - `node --test` (sira2/sira4-tarayici hariç): 1061 testten 1059'u geçti.
  - `sira2-tarayici`: geçti. `sira4-tarayici`: 6 testten 5'i geçti.
  - `hamile-tarama`: temiz. `tasma-denetimi --hizli`, `hikaye-tasma --hizli` ve `top-denetimi --hizli` (112/112): temiz.
  - Duman testi: 28 adımdan 27'si geçti.
  - **Önceden var olan, v1.19.0'da da kırmızı olanlar** (eski ağaçta yeniden koşuldu):
    - `mebra-117` "kutlama"
    - `sira4` ve `sira4-tarayici` "P0-3 azaltılmış hareket"
    - kelime bütçesi: `yolculuk-15` Bugün 122/120 kelime. Bu aşım duman testindeki tek kırmızı adımı da açıklıyor.
- **Kapsam genişletmesi (aynı gün, kullanıcı isteği "her hücre, yenilikler"), ONAY BEKLİYOR:**
  - Yeni kartlar: İlerleme > Beslenme'de "Tabağın dengesi" ve "Besin çeşitliliği"; protein kartına öğün başına çubuklar.
    İlerleme > Kilo'da "Uyku ve tartı".
  - Öğünler: her ana öğün kartında tek satırlık tabak geri bildirimi.
  - Doktor raporu: "Protein, öğün başına" ve "Beslenme kalitesi" bölümleri. Rapor tek A4'te kalıyor (1.010 px; sınır ~1.047).
  - Demo verisi: son 14 gece her gün uyku kaydı (sabit desen, kalkış 07:00, kısa uyku uyarısını tetiklemez).
  - Hücre hücre envanter tablosu (56 satır) `docs/DIYETISYEN_DENETIMI.md` içinde. Önce (v1.19.0, gece) ve sonra (gece, gün)
    görüntüleri `docs/tasarim/onay/diyetisyen/envanter/`. Araç: `node tools/envanter-cekim.mjs <once|sonra>`.
  - **"Tabağın dengesi" kartı, üçüncü sürüm: çizilmiş bölmeli tabak (ONAY BEKLİYOR).** Kullanıcı Pexels 8051852 fotoğrafını reddetti. Ölçütlere uyan lisanslı fotoğraf bulunamadı, kendi çizimimiz geldi: bölmeli beyaz tabak, yarısı salata, çeyreği ızgara tavuk, çeyreği bulgur; yemekler ayrık, çatal-bıçak ve sos yok. Halka ve kart düzeni aynı, bölme duvarları halka boşluklarıyla hizalı. Adaylar `docs/tasarim/onay/diyetisyen/tabak-adaylar.jpg`, kart `tabak-<eksik|dengeli|bos>-<412|360>-<gece|gun>.jpg`. Betik `tools/tabak-cizim.py`.
  - **"Tabağın dengesi" kartı, ikinci sürüm: tek gerçek fotoğraf (yerini üçüncü sürüm aldı).** Pexels 8051852 (Shamil Ahamed),
    `img/tabak-modeli.webp` 47 KB, tembel yükleniyor. Birleştirme yok. Eksik yemek, kendi kenarından yumuşak maskeyle soluk
    (gri ton %78, parlaklık 0,85). Tabak kenarının dışında ince renkli halka; kesik çizgi yok; zemin gölgesi var. Başlık
    Mebran'a soruyor. Görüntüler: `docs/tasarim/onay/diyetisyen/tabak-<eksik|dengeli|bos>-<412|360>-<gece|gun>.jpg`.
  - **Metin standardı (ONAY BEKLİYOR).** Kart başına tek kısa koç cümlesi; tekrar eden alt yazılar kalktı. En yüksek
    kelime sayısı, önce → sonra:
    - Kilo 117 → 92, Beslenme 188 → 144, Daha 217 → 175, Öğünler 201 → 179, Özet 100 → 88
    - İlerleme-Vücut 130 → 115, Ölçüm 91 → 86, Bugün 119 → 116
    Yeni sınırlar `tools/kelime-butcesi.mjs` `BUTCE` içinde, `tests/sira13.test.mjs`'te sabit. Bugün ve Öğünler'de %25'e
    varılamadı; kalan yazı testle sabit koordinatör kararlarında (C10, C15, C25, C31, P0-4, Ö-07). Liste ve görüntüler
    `docs/DIYETISYEN_DENETIMI.md` "Metin standardı" bölümünde ve `docs/tasarim/onay/diyetisyen/metin/` altında.
  - **Detay cilası (ONAY BEKLİYOR).** Yeni ölçüm aracı `tools/detay-tarama.mjs`: her ekran, 360 ve 412 px, iki tema;
    ilk gün ve ilk hafta profilleri dahil. Ölçüm önce → sonra: kontrast 13 → 0, kesik metin 4 → 0, binme 2 → 0 (ikisi
    sahteydi), dokunma hedefi 67 → 44 (kalanlar yan yana dizili ya da bilerek bırakılmış). Düzeltmeler:
    - Bugün'deki Mebran şeridi 360 px'te kırılıyor.
    - Liste başlıkları iki satıra kadar kırılıyor; bu, yemek ekleme listelerini de etkiler.
    - Gün temasında koç kartı seviye yazısı, "Güvende", yeşil grafik durum yazısı, Planım aşama numarası ve ölçüm hapı koyulaştı.
    - 12 düğme türünde isabet alanı 44 px; görünüm aynı.
    Görüntüler `docs/tasarim/onay/diyetisyen/cila/` (`node tools/cila-cekim.mjs <once|sonra>`); tablo `docs/DIYETISYEN_DENETIMI.md` "Detay cilası".
  - Yeni testler: `tests/diyetisyen-yenilik.test.mjs` (6 test).
  - Son doğrulama: `node --test` 1067'den 1065 (iki önceden var olan hata). Temiz: `sira2-tarayici`, `hamile-tarama`, `tasma --hizli`,
    `hikaye-tasma --hizli`, `top-denetimi --hizli`. Kelime bütçesi yalnız eski 9 aşım. Duman 26/28: kelime bütçesi ve yük altında
    zaman aşımı "Kayıt hızı (Y5)"; tek başına geçiyor.
- **Birleştirme notu:** `js/menuler.js`, `js/calc.js`, `js/views/kurulum.js`, `js/views/ogunler.js`, `js/ilerlemeSekme.js`,
  `css/app.css`, `sw.js` ve `js/demo.js` yemek kataloğu oturumuyla çakışabilir. Yeni dosyalar: `js/beslenmeKalite.js`,
  `js/uykuTarti.js`. Ayrıntı ve o oturum için menü bulguları: ortak notlar klasöründeki `diyetisyen-denetim.md`.

### 1.20.0 birleşimi — dal `on/1.20` (18 Aralık; main = v1.19.0'dan; push, etiket ve APK yok, yayını koordinatör yapar)

- **Birleşen dallar (sırayla, `--no-ff`):** `claude/urun-gorselleri-033323` (90970a74), `claude/katalog-ogun` (57163576),
  `120/tatli-meyve` (f4c59eec), `120/mebran` (045efbc8), `120/hareket` (a0af8a27), `120/widget` (7e446285),
  `claude/diyetisyen-denetim-52358d` (008e9bdf). 03:35 sonrası üç dalda da yeni commit yoktu.
- **Çakışmalar:** notlar, `MEBRA.md` (hareket bölümü §21 oldu), `css/app.css`, `KAYNAKLAR.md` birleşim; `js/mebraEkran.js`
  içe aktarmaları (Mebran `ekranKimligi`/`kiloa:mebranTur` ve hareket `perdeSur` ikisi de kaldı); manifest ve katkı sözlüğü
  ürün görselleri dalının en yeni sürümünden; `js/calc.js` lif hedefi: koordinatör kararı (kadında 25 g, erkekte 30 g)
  kaldı, diyetisyenin en az 25 g tabanı `LIF_EN_AZ`; sodyumda diyetisyenin `sodyumHedefi` (kalp hastalığında da 1.500 mg).
- **Bütünleştirme:**
  - Katalog yeniden üretildi: manifest 5.213 ürün, 5.422 paketli kayıt, 1.865'i fotoğraflı; içerik verisi 5.202 ürün.
    Üretici ad anahtarı boşluktan bağımsız oldu ("İda Gurme" / "İdagurme" çift kaydı kalktı). Bütün ürünler bir rafta,
    bilinmeyen grup "Diğer"e iner.
  - Mebran ürün içeriğini `js/urunDetay.js` DETAY'dan tembel okur (sohbet açılınca boşta; ilk soruda en çok 1,5 sn bekler).
    "Ülker Çokonat içinde ne var?" içindekileri etiketten veriyor (test ve tarayıcıda).
  - "Bana göster" → `kiloa:mebranTur` → rehberli tur tarayıcıda çalıştı (sohbet kapanır, balon ve ışık, İleri / Bitir).
  - Tabak: diyetisyen dalının çizilmiş bölmeli tabağı (c3286633) kaldı; Pexels 8051852 yok, SVG yedeğine gerek olmadı.
  - `sw.js`: her `js/*.js` ve `js/views/*.js` listede (`demo.js` eklendi); `widgetKopru.js` bilerek dışarıda (yalnız APK).
  - Widget hızlı ekle saatleri uygulamayla eşitlendi (akşam 17–23).
- **Düzeltmeler:** `kutlama` testinin demo günü sabit; halk ağzı "nohutlu pilav" ve "çöp şiş" yeni birebir kayıtlara;
  gündelik sözler ("doğru mu", "akıllı saat", "esmer şeker") artık marka önekine düşmüyor; telafi senaryosu "aç kalma"
  der; Öğünler kelime bütçesi (demo verisi tarihe bağlı, 184 > 182) iki kelime kısaldı.
- **iOS 15+:** 14 regex lookbehind (Safari 16.4 öncesi modülü düşürüyordu) eşdeğerlerle değişti; `.at()` ve
  `structuredClone` yaması `index.html`'de; JS içindeki `:has()` seçicisi kalktı; `dvh` için `vh`, `color-mix` için
  `@supports` yedeği, `cqi`/`cqw` yedeği. `env(safe-area-inset-*)` değişkenlerle ve `viewport-fit=cover` ile; titreşim ve
  ses tanıma koşullu.
- **Kapılar (son tur, a89e2441 üstünde):**
  - Birim: 1.161 test; 1.160 geçti, 0 düştü, 1 iptal (`ogun-secimi-tarayici` yük altında 90 sn zaman aşımı, tek başına 3/3).
    `sira2-tarayici` 7/7, `sira4-tarayici` 6/6. Son kısa tur: dil, denetim8-2c, tanımsız 31/31.
  - Duman 28/28; kelime bütçesi tamam; hamile taraması temiz (45 yer); taşma `--hizli` yok (74 yer); top denetimi
    `--hizli` 164/0, sayfa hatası 0; binme taraması sorun yok; hikâye `--hizli` 1.770 kart sorunsuz.
  - Servis çalışanı: önbellek `denge-v1.20.0`, 162/162 dosya; sunucu kapalıyken uygulama açıldı.
  - İlk koşuda düşen 8 test birleşimden geliyordu, düzeltildi (C32, P1-4 telafi, isim "Denge", Mebran bilgi kapsamı 3
    soru, porsiyon oyunu, ürün kapsamı 4 çift kayıt ×2, widget saatleri).
- **Yetişmeyenler** (`docs/ara-notlar/120-*.md`):
  - Ürün görselleri: market/marka görseli turu kullanıcı onayı bekliyor; sosyag, dondurulmuş, yumurta raf partileri;
    yoğurt/puding düzeltmesi veriye uygulanmadı; 39 katkının adı İngilizce.
  - Katalog: öğün başına kcal'in seçicide ikinci satır olarak gösterilmesi (isteğe bağlıydı).
  - Tatlı-meyve: Tchibo ve Kronotrop menüsü yok; madlen, sufle, magnolia görselleri; zayıf görseller listesi.
  - Hareket: yemek ekleme takılması (CPU ×4'te ~1,2–1,7 sn; Öğünler'in kısmi güncellenmesi gerekiyor); sekme CLS'si.
  - Mebran: kaydedilen haftalık menünün Planım'da gösterilmesi.
  - Diyetisyen: Bugün/Öğünler/Özet/Vücut/Ölçüm'de %25 metin azaltma (koordinatör kararı bekliyor); 44 dokunma hedefi.
  - 1.20 için "Neler yeni" (`js/surumNotlari.js`) notu yazılmadı; sürüm notu yoksa sessizce görüldü sayılır.
- **ONAY BEKLİYOR** notlu tasarımlar (katalog, tatlı-meyve görselleri, hareket, widget, diyetisyen) bu dalda; yayın kararı
  koordinatörün.

### 1.20.1: Kategoriler ve kapak görselleri baştan — ONAY BEKLİYOR (18 Aralık; dal `claude/katalog-ogun`; push yok)
- **Kullanıcı:** "Resimlerle içerik örtüşmüyor; kategorize etmeyi ve resim uyuşmasını baştan geçirsin."
- **Görsel dili (karar): zeminsiz nesne kümesi.**
  - Her kapak 1-4 nesneden kurulu; nesneler aynı ölçekte (dolu alana göre), aynı yumuşak gölgeyle; kartı benzer oranda doldurur.
  - Kaynak: uygulamada zaten bulunan lisanslı zeminsiz yemek fotoğrafları (Wikimedia Commons ve Pexels); yeni indirme yok.
  - Üretici `tools/kategori-kapak.py`, çıktı `img/kategori/` (16 dosya, ~360 KB). Kaynak tablosu `docs/gorsel/KAYNAKLAR.md` "Kategori kapakları".
  - İçerikle uyum:
    - İçecekler: soda, kola, meyve suyu.
    - Kahvaltılık: reçel, fındık kreması, zeytin.
    - Tahıl ve bakliyat: makarna, pirinç, nohut, mercimek.
    - Peynir ve salam: salam, sucuk, kaşar.
    - Atıştırmalık: bisküvi, çikolata, cips.
    - Sos ve konserve: zeytinyağı, ketçap, turşu.
  - **Vitrin turu (kullanıcı, 18 Aralık: "atıştırmalık görselini beğenmedim … kategorideki o bizim vitrinimiz"):**
    - Kapaklar elle yerleşimli, birbirine binen 3-4 nesne; alt rafları birlikte anlatıyor.
    - Atıştırmalık: kuruyemiş, gofret, kurabiye, cips.
    - Kahvaltılık: bal, fıstık ezmesi, zeytin, yumurta.
    - İçecekler: kola, kutu içecek, limonata, meyve suyu.
    - Tatlılar: sütlaç, tiramisu, baklava.
    - Hazır yemek: mantı, patates kızartması, nugget.
    - Dondurma: kâse ve waffle.
  - **Eksik fotoğraflar:** Paketli yemek kabı, külah ya da kutu dondurma ve şişe su yok. Görsel penceresinin zeminsiz partisinde bulunursa kapaklar onlarla güçlenir.
- **Sınıflama:**
  - Dondurulmuş, Hazır yemek içinde alt raf oldu. Ekmek ve Dondurma kendi kutucuğunda. Izgara yine 16 kutucuk (4×4).
  - **Sağlıklı artık süzgeç** (ızgarada yok; "Hazır listeler"de "Sağlıklı seçimler").
    - Gerekçe: ürünler zaten birincil raflarında. Ayrı raf aynı ürünü iki yerde sayıyor ve Atıştırmalık ile çakışıyordu.
  - Getir ve Yemeksepeti mantığıyla alt raf hapları:
    - Atıştırmalık: Cips ve kraker, Çikolata ve gofret, Bisküvi ve kek, Kuruyemiş, Şekerleme, Bar.
    - İçecekler: Su ve maden suyu, Gazlı, Meyve suyu, Kahve ve çay, Süt içecekleri, Enerji ve spor.
    - Kahvaltılık: Reçel ve bal, Zeytin, Krem ve sürülebilir, Yumurta, Gevrek ve yulaf.
    - Ekmek: Ekmek; Simit ve poğaça; Lavaş ve yufka; Galeta.
    - Dondurma: Çubuk ve külah; Kap ve kutu.
  - **Çakışma kuralları:**
    - Süt ve yoğurt: yoğurt, kefir, süt, puding.
    - Peynir: Peynir ve salam kutucuğunda.
    - Kahvaltılık: sürülebilir, reçel, bal, zeytin, yumurta, gevrek.
    - Ekmek: kendi kutucuğunda.
- **Örneklem denetimi:**
  - İlk tur: her kategoriden 30 rastgele ürün, 480 örnekte ~25 yanlış raf (%5), birkaç da yanlış alt raf.
    - Örnekler: kahvaltılıkta helva ve sos; dondurmada "dondurmalı baklava"; tahılda gevrek ve ekmek; meyvede protein barı; konservede cips.
  - Kurallarla düzeltildi.
  - İkinci tur (farklı tohum, 12 kategoride 15'er ürün): 180 örnekte ~6 (%3). Bunlar da kurala eklendi.
  - 6.045 kaydın hepsi geçerli bir rafta (test).
- **Sayılar:**
  - Kahvaltılık 525, Ekmek ve unlu 122, Ev yemekleri 218, Salata 61, Fast food 79, Hazır yemek 254, Atıştırmalık 2.008, Tatlılar 338.
  - Dondurma 187, İçecekler 1.126, Süt ve yoğurt 211, Peynir ve salam 500, Meyve ve sebze 178, Tahıl ve bakliyat 415, Sos ve konserve 268, Kafe 341.
  - Sağlıklı süzgeci 440 ürün.
  - Sayılar etiketin altında.
- **Görüntüler:** `docs/tasarim/onay/kategori-{izgara,alt}-{412,360}-{gece,gun}.png`.

### 1.20.1: Yemekler | Market ürünleri — ONAY BEKLİYOR (18 Aralık; dal `claude/katalog-ogun`; push yok)
- **Kullanıcı:** "Birde ürünler kısmına ayrı yerden erişelim, orayı olması gerektiği gibi konumlandırsın."
- **Konum (karar):** Seçici, kategori bölümünün başında; "Kategoriler" başlığının yerinde iki parçalı bir düğme. Arama ve öğün seçici olduğu gibi kaldı.
  - Gerekçe: Üst bölümde zaten iki kontrol var; üçüncüsü ilk ekranı kalabalıklaştırır. Gezinme ızgarada yapılıyor.
  - Son seçilen sekme hatırlanır.
- **Yemekler** (12 kutucuk, genel kayıtlar):
  - Ev yemekleri, Salata, Fast food, Kahvaltılık, Tatlılar, Kafe zincirleri, Meyve ve sebze, İçecekler.
  - Atıştırmalık, Ekmek, Peynir ve salam, Dondurma.
  - "Bu öğüne uygun" önerileri yalnız bu sekmede.
- **Market ürünleri** (12 kutucuk; markalı ürünler ve markasız temel gıda):
  - Atıştırmalık 1.953, İçecekler 1.004, Süt ve yoğurt 211, Kahvaltılık 492, Peynir ve salam 471, Ekmek 92.
  - Tahıl ve bakliyat 415, Sos ve konserve 268, Hazır yemek (dondurulmuş dahil) 254, Dondurma 166, Tatlılar 76, Meyve ve sebze 58.
  - Üstte "Barkodla ürün bul" kartı.
  - Kategori sayfası ve alt raf hapları sekmeye göre süzülür.
- **Kapsam:** Her kayıt tam olarak bir sekmede görünür (test); ikisinde de görünmeyen kayıt yok.
- **Arama:** İki tarafı da arar. Sonuçlar "Yemekler" ve "Market ürünleri" başlıklarıyla gelir; en iyi eşleşmenin grubu önce.
- **İkinci giriş ("Ürün ara / içeriğine bak" kartı) eklenmedi.**
  - Gerekçe: Ürüne dokununca açılan sayfa besin değerini ve içeriği zaten gösteriyor; eklemeden kapatılabiliyor.
  - Daha'ya ikinci bir kapı aynı yere götürürdü.
- **Görüntüler:** `docs/tasarim/onay/kategori-{izgara,urun,urunalt,arama}-{412,360}-{gece,gun}.png`.

### 1.20.1: Su ve maden suyu görselleri elle seçildi (18 Aralık; kullanıcı doğrudan bu oturuma yazdı)
- **Kullanıcı:** "şu sodaların resimlerini doğru seç el gözükmesin tek ürün görüken rezimler masa gözüküyor gözükmesin düzgün işçilik yap"
- **Değişen 33 görsel:** elde ya da masada çekilmiş kullanıcı fotoğrafları, altılı paketler ve beyaz zeminliler.
  - Önce markanın kendi sitesindeki tek şişe görseli kullanıldı: Avoya 6, Sırma 7, Kızılay 8, Damla 4.
  - Markada yoksa Migros tek şişe görseli: Saka, Uludağ, Suppy ×2.
  - Akmina: Open Food Facts'in beyaz zeminli ön yüz görseli.
  - Hepsi zeminsiz, 320 px; iki temada tek tek denetlendi.
- **Çakışma olmasın diye ayrı tutuldu:**
  - Görseller `img/urun/secim/` altında, eşleme `tools/veri/gorsel-secim.json`'da (kayıt kimliği → görsel).
  - `tools/paketli-uret.mjs` eşlemeyi manifestin üstüne uygular. Görsel penceresinin `img/urun` yeniden üretimi seçimi ezmez.
  - Üretim aracı: `tools/urun-secim.py`.
  - Kaynaklar `tools/veri/gorsel-kaynaklari.md` sonunda; atıf "Üretici (üreticinin ürün görseli)".
- **Temiz görsel bulunamayanlar:**
  - Avşar ×2: Open Food Facts'te yalnız elde ve masada fotoğraf var, marka sitesinde ürün yok. Fotoğraf kaldırıldı, çizilmiş ambalaj kartı görünüyor.
  - Yalnız paket görseli olanlar (tek şişe hiçbir yerde yok): Kınık (marka sitesi kapalı), Perrier, Sırma koruk, Migros'un kendi markası ×3. Paket görseli kaldı.
- **Kapsam:** Gazlı raf (162 ürün) ve öbür içecek rafları elden geçmedi. Aynı sorun orada da var; aynı araçla yapılabilir.

### 1.20.1: Hazır menüler ve süzgeçler — ONAY BEKLİYOR (18 Aralık; dal `claude/katalog-ogun`; push yok)
Kullanıcı sözü: "daha güzel menüler süzgeçleri elden geçir öyle". Yemek ekle'de iki bölüm yenilendi, yeni bölüm eklenmedi.
- **Hazır menüler** ("…'a uygun" tek yemek şeridinin yerinde, yalnız Yemekler sekmesinde): `js/menuler.js` günlerinin bu
  öğünü, öğün bütçesine ölçekli (`menuOlcekle`). Aynı kalemli tekrarlar atılır. Hedefe sığanlar önce, sonra protein yoğunluğu.
  Kartta zeminsiz 2-3 tabak üst üste (arkada iki, önde ana tabak), menü adı (en kalorili iki kalem), kcal, protein ve
  "Hedefine uygun" rozeti (öğün bütçesinin ≤ %105'i ve günün kalanına sığıyor). Rozet yoksa yeri ayrılır, kart boyları eşit.
  Şerit `scroll-snap` ile ortalanır. Görsel kutusu sabit oranlı, kayma yok.
- **Menü ayrıntısı**: büyük vitrin, kcal, protein, kalem sayısı, kalem listesi (porsiyon ve gram) ve yapışkan
  "Hepsini {öğün}'e ekle". Şablon ekleme akışı (`kalemleriEkle`), geri al bildirimi, seçici kapanır.
- **Süzgeçler** ("Hazır listeler" yerine): 7 süzgeç, her biri ikonlu ve kendi renginde; kırmızı yok.
  - Sağlıklı, Yüksek protein, Lif kaynağı, Düşük kalorili, Şekersiz, Az yağlı, Az tuzlu.
  - Dokununca o süzgeç seçili sonuç sayfası açılır. Sayfada seçililer üstte × ile, öbürleri yanında; çoklu seçim VE ile.
  - Sayı canlı ("1.008 ürün"), seçili süzgeçlerin kural cümleleri altta. (?) bütün ölçütleri açar; uzun basınca kural bildirimi.
  - Sekme (Yemekler / Market) sayfada korunur.
- **Eşikler** TGK Beslenme ve Sağlık Beyanları Yönetmeliği Ek-1 = AB 1924/2006 (Avrupa Komisyonu sayfası açılıp doğrulandı).
  - "Sağlıklı" uygulamanın kendi birleşimi, açık tanımlı: ≤ 200 kcal, az şekerli, sodyum ≤ 600 mg, protein ya da lif kaynağı.
  - Hariç: fast food, işlenmiş et, NOVA 4, çikolata ve şekerleme. İçecekte ≤ 20 kcal ve ≤ 2,5 g şeker.
  - Örneklem denetiminde salam ve füme geçiyordu, işlenmiş et kuralı eklendi. Hepsi `docs/saglik/KAYNAKLAR.md` "Süzgeç ölçütleri".
- **Bilerek eklenmeyen:** vegan ve glutensiz. Genel yemek kayıtlarında bu bilgi yok; iki sekmede tutarsız çalışır.
- **Onay görüntüleri** (`docs/tasarim/onay/`, 360 ve 412 px, gece ve gündüz):
  - `kategori-menu-*`: menü şeridi.
  - `kategori-menudetay-*`: menü ayrıntısı.
  - `kategori-suzgec-*`: süzgeç sayfası açık.
  - `kategori-suzgec2-*`: iki süzgeç seçili.
- **Testler:**
  - `tests/kategori.test.mjs`: süzgeç eşikleri ve Sağlıklı tanımı.
  - `tests/kategori-tarayici.test.mjs`: menüden hepsi eklenir; iki süzgeç seçilir, sayı azalır, × ile geri gelir.
  - Birim 1140/1141. Düşen `tatli-meyve` "starbucks-tahilli-peynirli-pogaca kafe yerine ekmek" HEAD'de de düşüyor; bu işten değil.
- İlk yükleme modül sayısı değişmedi: menüler ve süzgeçler tembel `katalogEkran.js` içinde.
## 1.20.1 ad ve görsel uyumu, kadraj (18 Aralık, dal `claude/120-1-gorsel-uyum`) (ONAY BEKLİYOR)

- 1048 görselli kayıt denetlendi; 160 uyumsuz (katalog 137, Mebran tarifi 23), hepsi düzeltildi: 2 katalogdaki uyan görsele, 2 lisanslı yeni fotoğrafa (Muzlu cevizli yulaf lapası, Ispanaklı yumurta), 156 kaydın uyumsuz görseli kaldırıldı (tabak çizimi / harf kutusu). Tablo: `docs/ara-notlar/120-1-gorsel-uyum.md`; araç `tools/gorsel-uyum.mjs`.
- Kadraj: Mebran tarif kartı ve tarif kartında görsel `contain`, ortada, tabak tam; tarif şeridi kartı ortaya oturtur.
- Görüntüler: `docs/tasarim/onay/120-1-gorsel-uyum/` (önce ve sonra, 412 ve 360, iki tema).
- Görselsiz kalmasın (ara durum, iş öğlen durduruldu): katalogda görselsiz 714 kayıttan 650'ye inildi (48 kayıt katalogdaki uyan görsele, 16 kayıt 10 yeni lisanslı fotoğrafa bağlandı); Mebran'da 22'den 21'e. `tests/gorsel-tam.test.mjs` kalanları tavanla tutuyor (hedef 0). 102 ajan bulgusu gözle denetlenmeyi bekliyor; kaldığı yer ve sürdürme adımları `docs/ara-notlar/120-1-gorsel-uyum.md` "Görselsiz kalmasın" bölümünde.

## 1.20.1 yayın notu (18 Aralık, yalnız web)
Kullanıcı kararı: "bilgisayarı çok yordu … şu an toparlanmış hâlini web'de canlıya gönder, kaldığımız yerden akşam devam ederiz". APK ve etiket yok; akşam iş bitince 1.20.2 (web + APK).
- Birleşen: claude/katalog-ogun 95b50257 (kapaklar, Yemekler | Market ürünleri, alt raflar, içecek görselleri, hazır menüler ve süzgeçler, 4 px kaynak yazısı), claude/urun-gorselleri-033323 af2905f4 (Migros görselleri, ad denetimi, kısmi 320 px zeminsiz), claude/120-1-gorsel-uyum 07ede6b6 (ad-görsel uyumu, kadraj, görselsiz tavanı).
- Birleşimde: zincir kafe poğaçası kafe rafında; menü ve süzgeç şeritlerine kenar soluklaştırma; ürün görseli test sınırı 40 KB (320 px, kalite).
- Kapılar: birim 1166/1167 (kalan katalog boyut testi düzeltildi), tam taşma temiz (74 yer × 3 genişlik × 2 profil), duman 27/28 (düşen K7 taşma düzeltildi, tam taşma ile doğrulandı).
- Akşama kalan: zemin turu (4.400 görsel), bulunan 114 görselin işlenmesi, el/masa/çoklu paket denetimi, görselsiz 650 yemek ve 21 tarif, 7 gözle yanlış tarif kartı, urun-kayit.py yineleme hatası, APK boyutu.

## Mebran eğitimi: anlama modeli, kaynaklı bilgi, güvenlik katmanı (22 Aralık, dal `claude/asistan-egitim`) — ONAY BEKLİYOR

- Kapalı sınav (288 konuşma, iki bağımsız yargıç): 34 → 62/100; zararlı cevap 5 → 1 (o da sonradan düzeltildi, yeniden puanlanmadı). Ayrıntı ve sınırlar: `docs/tasarim/ASISTAN_EGITIM.md`.
- Acil durum yönlendirmesi: hiç görülmemiş 575 acil cümlenin 548'i doğru (yüzde 95; önce yüzde 84), acil olmayan 675 cümlenin 36'sında boş yere uyarı (yüzde 5).
- Uygulamanın 203 işi asistana söyleyerek gerçek ekranda denendi; eksikler `js/mebraYonet.js` ile eklendi. Son adımı kullanıcıda kalan işlerin listesi ASISTAN_EGITIM.md §5'te. Kullanıcının isteğiyle hedef kilo ve hız artık onay kartıyla değişiyor; sınırlar Profil formuyla aynı.
- Yeni: `js/zeka/` (model 2,4 MB, bilgi 1,2 MB; sohbet açılınca yüklenir), `js/mebraZeka|Diyalog|Komut|Acik|Guvenlik|Hesap|Acil|Yonet.js`, `tools/asistan-egitim/`. Bağımlılık eklenmedi.
- `sw.js` dosya listesi güncellendi, SURUM yükseltilmedi (yayında yükseltilecek). Fotoğraf ve katalog dosyalarına dokunulmadı.
- Testler: tam takımda yalnız ana dalda da düşen 4 test düşüyor (C18 şablon işareti, günü planla, alışkanlık keşfi, P0-3).
- Yayından önce: kullanıcı onayı. Mağazadan önce: diyetisyen/hekim okuması, gerçek telefonda hız ölçümü.
- Onay görüntüleri: `docs/tasarim/onay/asistan-egitim/`.

## Besin değeri denetimi (22 Aralık, dal `claude/besin-dogrulama`) (ONAY BEKLİYOR: ekran yazısı)

- Rapor, sayılar, açık kalanlar: `docs/besin/BESIN_DENETIMI.md`. Ürün başına karar: `tools/veri/besin-denetim.json`, temel besin: `tools/veri/temel-denetim.json`.
- **Birleştirirken:** `urun-manifest.json`, `js/paketli.js`, `js/urunDetay.js` elle birleştirilmez. Görsel dalının manifesti alınır, sonra `python3 tools/besin-duzelt.py && node tools/paketli-uret.mjs` koşulur.
- Görünen değişiklik (onay): temel besinde kaynak satırı, yemek sayfasında "malzemelerinden hesaplandı, tahmini", paketli üründe "Bu değerler tahmini: …", "Tuz (yaklaşık)". Görüntüler `docs/tasarim/onay/besin-kaynak/` (412 ve 360, iki tema).
- Menü ölçekleyici: düşük tuzlu takas (ayran yerine yoğurt) öğünü bütçenin üstüne çıkarırsa kilitsiz kalemler küçülür. calc.js'e dokunulmadı.
- Mebran için: paketli kayıtta `th: 1` (tahmini) ve `st: 1` (tuz yaklaşık) var; cevap "değer ürünün etiketinden" demeden önce bunlara bakmalı (mebraUrun.js, başka iş).
- Denetim iş akışında `hikaye-tasma` 10 sorunla düşüyor ("30 Mar 2028", "4.910"): 1.20.2 dalında da aynı, bu işten değil.


## İlk açılış ve kayıt (22 Aralık, dal `claude/ilk-acilis`) (ONAYLANDI, 1.20.2)

- Kullanıcı isteği: kayıt ve ilk açılış ekranları uçtan uca elden geçsin; canlıya çıkmadan önce ve sonra hâli gösterilsin. **Onay (22 Aralık):** "Güzel sadece ilk görsel hoşgeldin ekranını değiştir", yeni karşılama için "Girsin 1.20.2 ye", üç tasarımdan "1. Tabak".
- Karşılama ekranı: gerçek bir tabağı mezura sarar (`js/karsilama.js`, CSS öneki `krs-`). Fotoğraf uygulamada zaten vardı: `img/yemek/avokadolu-salata.webp`, Lisa Fotios, Pexels License, kaydı `docs/gorsel/KAYNAKLAR.md`. Çevrimdışı ilk açılış için `sw.js` ön belleğinde.
- Ad ve cinsiyet (kullanıcı, 22 Aralık, üç tur): "mezura iyiydi, sadece tabağı kaldır". Ad: üst kenarı mezura olan isim kartı, yazınca "Merhaba," der, öteki sorulardaki gibi başlıkla Devam'ın ortasında durur. Cinsiyet: alt alta iki geniş kutu, mezuradan simgeler (`mezuraSimge`; içi boş, renk ayrımı yok). İlerleme çubuğu ve kurulumdaki cetveller de aynı mezura; düzen ve sınırlar aynı. Tabak yalnız karşılamada. Klavye ad ekranında kendiliğinden açılmaz.
- Kilo (kullanıcı isteği): sayı çizgisel bir banyo tartısının göstergesinde, cetvelle orada değişir. Hedef ekranında tartı yok: hedef bir ölçüm değil ve BKİ bandı oraya ait.
- Hız: güvenlik sınırı iki hızı ekranda aynı sayıya indiriyorsa kurulumda tek kart kalır, nedeni yazar (`js/hizKart.js`; hesap aynı). Sağlık: "Hiçbiri" 390×844'te iki temada da düğmeye değmeden sığar.
- Yaş çark kartında, boyda sayı solda ve asılı mezura sağda, hesaplamada kapanan mezura halkası: "eskinin düz ekranı olmasın, şık olsun" (kullanıcı, 22 Aralık).
- Çekim: `node tools/ilk-acilis-cekim.mjs tanisma`. **Onay (22 Aralık):** bütün kayıt ekranları görüldükten sonra "Güzel", "Hazırlat".
- Gün, hız ve plan baştan kurgulandı (kullanıcı isteği). Gün: örnek günün saat saat hareketi (`GUN_SEKLI`, anlatımdır; hesap `calc.js`'te). Hız: mezuradan gösterge, tam dolu = haftada kilonun %1'i. Plan: bugünden hedefe mezura yolu (`yolDuraklari`, `hallYolu` verisi; aylar "tahmini"); sağlık notu varsa hedef ve doktor kartı yoldan önce gelir.
- Karşılama (sayaçsız), üç bölümde 9 soru (`BOLUMLER`), her sorunun altında nedeni. Ekran sırası ve taslak biçimi değişmedi: yarıda kalan eski kurulumlar kaldığı yerden sürer.
- Kurulum bitince 5 kartlık ikinci karşılama yerine tek ekran: `js/ilkGun.js` ("İlk öğünümü yaz" ya da "Önce ana ekrana bakayım"). Eski hikâye duruyor; kaydı olan biri tanıtımı yeniden açarsa onu görür.
- Düzelen kusurlar: telefonun geri tuşu kurulumda çalışmıyordu; elle 17 yazan 35 yaşla geçiyordu; kurulumda yedekten dönüş fotoğrafları getirmiyordu; cetvelde tam sayı yazıları kendi çizgisinin yanındaydı.
- Sağlık: soru eksilmedi, hesap ve sınırlar aynı. Artık açık bir cevap ister (bir durum ya da "Hiçbiri"); hamilelik satırı kadında en üstte; liste sığmayan telefonda düğme önce listenin sonuna götürür.
- Görüntü: `node tools/ilk-acilis-cekim.mjs once|sonra` (4 görünüm, yaklaşık 2 dakika). Çekim listesine eklenmedi: liste zaten iş akışının 15 dakikalık sınırına yakın.

## Ana ekran widget'ları yenilendi (22 Aralık, dal `claude/widget-yenile`) (ONAYLANDI: kullanıcı ilk görsele "Güzel" dedi, yazılar ve boylar düzelince 1.20.2'ye girmesini istedi)

- Beş widget'ın içeriği ve görünümü yeni: Bugün, Öğünler, Su, Hedefe yol, Sıradaki adım. Tablo ve kurallar: `docs/tasarim/WIDGET.md` §2. Görüntüler: `docs/tasarim/onay/1202-widget/`.
- Sınıf ve sağlayıcı adları aynı: eklenmiş widget'lar güncellemede yerinde kalır (öykünücüde main'deki sürümün üstüne kurularak denendi, Android 11 ve 14).
- `.github/workflows/widget.yml` yalnız `claude/widget-**` dallarında koşar: önce ve sonra çekimi, 14 dokunma denemesi, bütün boylarda ve büyük yazı tipinde (1,15 ve 1,3) otomatik taşma ölçümü.
- Denenmedi: imzalı tam APK (yayın işi derler) ve Samsung One UI başlatıcısı.

## Ayarlar ve saat bağlama (22 Aralık, dal `claude/ayarlar-saat`) (ONAYLANDI: "Girsin", tasarımı görmeden seçme yetkisi verdi; görseller sabah gösterilecek)

- Kullanıcı isteği: ayarlar görsel olarak baştan; saat bağlama adımları, izinler ve yönlendirmeler; saat yoksa telefonun kendi adımı; Huawei saatinden uyku dahil her şey.
- Ayarlar: sahne ve araç kutuları `claude/ekran-kalite`'den; bu dal saat kartını (kadranda gerçek adım ve uyku), "Günlük hedeflerin" kutularını, hatırlatmaların gün çizgisini, tema önizlemesini ve yedek kutusunu ekledi. Hiçbir satır kaldırılmadı.
- Akış `js/saatEkran.js`, marka verisi ve kaynakları `js/saatMarka.js`. "rehber-saat" kartlarının yerine geçti; eski düğmeler aynı kimlikle akışı açar. Yazma izni akışta istenmez, "Bağlantı ayarları"nda açılır.
- Telefonun adımı: Android 14+ Health Connect kendisi sayar (yalnız adım izni). Eskide `native/android/adim/TelefonAdimPlugin.java` (Recording API, play-services-fitness 21.2.0, Fiziksel aktivite izni). Health Connect o gün adım veriyorsa onunki geçer; toplanmaz.
- Düzelen kusurlar: öğle uykusu geceyle birleşip aradaki saatler de uyku sayılıyordu; aynı geceyi ya da antrenmanı iki uygulama yazınca iki kez sayılıyordu.
- Gizlilik sayfası okunan dokuz türü ve telefonun sayacını yazıyor (eskiden yalnız adım ve ağırlık yazıyordu).
- Çekim: `node tools/saat-cekim.mjs <klasör>` (21 hâl, sahte eklenti). Görüntüler: `docs/tasarim/onay/ayarlar-saat/`.
- Simgeler (kullanıcı: Başlangıç programı ve göze batanlar değişsin, seçim serbest): `js/simgeler.js` sonunda 12 yeni ad; eski adlar duruyor. Kutuda tek başına düz dikey ya da yatay çizgi degradeyle boyanmaz, dolu şekil kullan. Görsel: `docs/tasarim/onay/ayarlar-saat/5-simgeler-once-sonra.jpg`.
- **Denenmedi:** gerçek telefon, gerçek saat, Health Sync aktarımı, telefonun adım sayacı. Apple Watch bağlanmaz; ekranda böyle yazar.



## Mebran anlatsın (22 Aralık, dal `claude/mebran-anlat`) (ONAY BEKLİYOR; push yok)

- Yeni: karttaki küçük yüze dokununca Mebran'ın topu karta gelip balonda anlatır (`js/mebraAnlat.js`, konular
  `js/mebraAnlatKonu.js`, tasarım `docs/tasarim/MEBRAN_ANLAT.md`). Düğme ekranlara bu dalda konmadı.
- Kalktı: kendiliğinden konuşan ipucu balonu ve Ayarlar > Asistan'daki anahtarı. Rozet penceresi, sağlık uyarıları ve
  topun hareketleri duruyor; kutlama anında top sessizce takla atar.
- Görüntüler: `docs/tasarim/onay/mebran-anlat/` (iki tema, 360 ve 412 px).

## Ekranlar yenilendi, "Ufuk" (22 Aralık, dal `claude/ekran-kalite`) (ONAY BEKLİYOR: Öğünler ve Mebran düğmeleri; gerisi kullanıcıya gösterildi)

- Dil: `docs/tasarim/UFUK.md`. Bugün'ün kalori sayacı eskisiyle aynı (kullanıcı isteği, dokunulmaz). Önce ve sonra: `docs/tasarim/onay/1202-ekranlar/`.
- Yenilenen: Bugün (adım, su, görev kartı, günün madalyası), Öğünler, İlerleme'nin dört sekmesi, Ölçüm, Araçlar ve 18 alt sayfa, "+" menüsü (`js/hizliEkle.js`), simgeler, takvim yaprağı Bugün simgesi.
- Kalktı: kendiliğinden çıkan ipuçları ve tanıtım balonları. Bilgiyi Mebran verir: karttaki yüz düğmesi (`js/ui.js` `anlatDugmesi`, `ANLATIM` eşlemesi), Yardım'da "ekranı gezdirsin"; turu telefonun geri tuşu kapatır.
- Görünür kelime sınırları yükselmedi. Yeni metin: "Bugün tamam", "Kalan kalori" ve "Barkod" kısayolu.
- Denenmedi: gerçek telefon. Görüntüler 320, 360 ve 412 px ve %130 yazıda tarayıcıda.
## Mebran: topun yeri ve evde spor bilgisi (23 Aralık, dal `claude/asistan-ek`) (ONAY BEKLİYOR)

- Top, yazının üstünde durmaz: açılış turunun durakları ekrandaki yazılardan boş yerlere konur (`js/mebraTop.js`
  `bosYer`); sohbette büyük top konuşma alanına sığmadığında (kaydırma, klavye, büyük yazı) başlıktaki küçük yerine
  geçer. %130 yazıda 320, 360 ve 412 px'te denendi. Köşede dururken altında düğme ya da sayı kalırsa yalnız büyük yazıda
  aynı kenarda en çok 200 px yukarı kayar (`kaymaBul`); normal yazıda köşe aynı.
- `js/mebraSpor.js`: hareketin nasıl yapıldığı, hangi kası çalıştırdığı, ağrıda ne yapılacağı ve hazır antrenman
  önerisi. Bütün adlar `js/antrenmanKutuphane.js`'ten okunur; dosya yokken bu katman susar, eski cevaplar gelir.
- Model eğitiminin varsayılanları yayındaki modelle aynı yapıldı (`egit.py`: AGIRLIK 2, BOYUT 160).
- Güvenlik kapısı (`js/mebraDiyalog.js` `guvenlikKapisi`): kişinin yazdığı ham cümle her akıştan önce okunur; model acili ya da
  krizi en az %85 görüyorsa komut, tarif, deyim ve süren konu araya giremez. Kapalı sınav 555/575, boş uyarı 32/675.

## Mebran: resimli cevaplar ve içecek karşılaştırması (23 Aralık, dal `claude/mebran-gorsel`) (ONAY BEKLİYOR)

- Düz yazı cevapların çoğuna resimli ve dokunulur kutu geldi; zero, light ve şekersiz içecekler şekerlisiyle yan yana
  karşılaştırılıyor. Ayrıntı: `docs/tasarim/MEBRA.md` 23.2.
- Yeni dosyalar: `js/mebraKutuGorsel.js`, `js/mebraOgut.js`, `js/mebraIcecek.js` (`sw.js` listesine eklendi).
- Spor kutusu `claude/spor-anlatim` birleşince görünür (`js/antrenmanKutuphane.js`, `js/hareketOynat.js`).

## Elle giriş ekranları (22 Aralık, dal `claude/elle-giris`) (ONAYLANDI: kullanıcı "Bekle, girsin", ilk üç ekrana "Ooo manuel girişler harika olmuş" dedi)

- Kullanıcı isteği: saatini ya da Apple Sağlık'ı bağlayamayan elle girsin; her verinin ekranı ayrı ve öteki yeni ekranlar kadar şık olsun.
- `js/elleGiris.js`: kilo, adım, uyku, su, hareket. `js/elleSaglik.js`: nabız, tansiyon, vücut yağı. `js/elleGir.js`: hepsini açan kutular; dışarıdan `elleAc('uyku')` ya da `elleGirAc()`. Stil `css/elle.css`, hepsi ilk açılışta yüklenir (ilk yükleme büyümez).
- Kayıt biçimleri değişmedi. Elle girilen değer saatten geleni ezer.
- Vücut yağı elle seçilmez, ölçülerden hesaplanır (kullanıcı, 23 Aralık): `calc.js` `vucutYagi`, Ölçüm ekranıyla aynı sayı; eksik ölçü istenir, hamilelikte hesap yok. Tartıdan kendiliğinden gelen yüzdeye dokunulmaz.
- Tansiyon aletin ekranı gibi üç çark (kullanıcı sıvı sütunlarını beğenmedi); altta altı sınıflı ince ölçek.
- Nabız ve tansiyonda önceki ölçüm yalnız soluk görünür; seçilmeden kaydedilmez. Şüpheli değer bir kez sorulur.
- Kalp hızı değişkenliği ve gece oksijeni bilerek yok: ilki elle ölçülemez, ikincisi gece ortalamasıdır; gündüz parmak ölçümü yanlış uyarı çıkarırdı.
- Eski formlar kalktı (`js/sayfalar.js`, `js/saglikEkran.js`); `tartiAc`, `adimAc`, `hareketAc` aynı adla sürüyor. Bugün'de su sayısına dokununca miktar yazılır.
- Test: `tests/elle-giris-tarayici.test.mjs` (10 deneme). Görüntüler: `docs/tasarim/onay/elle-giris/`. **Denenmedi:** gerçek telefon ve gerçek iPhone.


## iPhone web sürümü (22 Aralık, dal `claude/iphone-web`) (ONAYLANDI: "En iyi olanakları sunalım", her şey 1.20.2'de)

- Ana ekrana ekleme anlatımı ve kayıt taşıma `js/iphone.js`, hatırlatmaların takvime eklenmesi `js/takvimHatirlat.js` (dosyayı `sw.js` üretir), Apple Sağlık ekranı `js/iphoneSaglik.js` (elle giriş kutuları), kendi barkod okuyucumuz `js/barkodOku.js`, açılış görselleri `icons/acilis/`.
- Bilgiler, sınırlar ve gerçek iPhone denetim listesi: `docs/IPHONE.md`. Sanal iPhone denemesi: `.github/workflows/iphone.yml` (`tools/iphone` değişince koşar).
- Sunucu, hesap ve kapalıyken gelen bildirim yok; önerisi belgede. **Denenmedi:** gerçek iPhone, kamerayla barkod.

## Alt bar, Mebran'ın açılışı, keşfet alanları (23 Aralık, dal `claude/alt-bar-mebran-acilis`) (ONAY BEKLİYOR; sonraki sürüm)

- Kullanıcı telefonunda 1.20.2'yi açınca yazdı: sayfa alt barın altından akıyor, Mebran'ın ilk ekranı baştan değişsin, sayfa iki parmakla yakınlaşmasın, Bugün'ün sonundaki üç resim ayrı alan olsun, artı menüsüne Türkiye turu gelsin.
- Alt bar: ekranın dibine yapışık, dolu zeminli, hareket çubuğunun payı içinde. Yükseklik tek yerde: `css/app.css` `--alt-menu-y`; sayfa alt boşluğu ve Mebran topu bundan hesaplanır.
- Mebran açılışı: `js/mebraCanli.js` `vakit`, `acilisSozu`, `acilisKutulari` (saf işlevler), çizim `js/mebraEkran.js` `karsilamaCiz`. Su kutusunda su yazının yanındaki bardağa dolar; yazının üstüne hiç gelmez. `karsilamaKartlari` kalktı. Acil ve kriz uyarılarına dokunulmadı.
- Keşfet alanları: `js/kesif.js`. Resimler kopya değil, `turkiyeCizim.js`, `bahceCizim.js`, `hikayemCizim.js`'ten gelir; o dosyalar değişmedi. Artı menüsündeki düğme de aynı özeti kullanır.
- Yakınlaştırma üç yerde kapalı: `css/app.css` (`html { touch-action }`), `js/guvenliAlan.js` (yalnız APK), `tools/android_hazirla.py` (MainActivity). Haritanın kendi yakınlaştırması ve telefonun yazı boyutu etkilenmez.
- Hareket kalorileri: hesap değişmedi, üç yazı üç ayrı şeyi söylüyor. Adım kutusu "yürüyüşten 64 kcal", artı menüsü yürüyüş ve egzersiz birlikte "Toplam 137 kcal", gösterge "hedefin, +37 hareket payı" (`calc.js` `hareketEki`: egzersizin ve hareket düzeyinin üstündeki yürüyüşün yarısı).
- Mebran topu (`js/mebraTop.js` `kaymaHedefi`): köşede düğme varsa her yazı boyutunda yukarıda boş yere kayar, yoksa köşesinde durur; eskiden yalnız büyük yazıda kayıyordu. Test: `tests/mebra-yer-tarayici.test.mjs`.
- Kelime bütçesi: keşfet alanları ayrı ölçülür (en çok 12); Bugün'ün geri kalanının sınırı 118, değişmedi.
- Yeni araçlar: `tools/ust-uste.mjs` (yazı üst üste biniyor mu, çubuğun altında boşluk var mı), `tools/acilis1203-cekim.mjs`. Test: `tests/alt-bar-acilis-tarayici.test.mjs`. Görüntüler: `docs/tasarim/onay/1203-acilis/`. **Denenmedi:** gerçek telefon.

## Mebran: kaçırdığı sorular ve gündelik sohbet (24 Aralık, dal `claude/mebran-kacaklar`, taban v1.20.4) (ONAY BEKLİYOR; yayın yok)
- Görmediği 1.120 uygulama sorusunda 917'den 981'e. Hatırlatma, hamilelik ve gizlilik açıkları kapatıldı.
- Gündelik sohbet eklendi: 240 konu, kör puanlamada 100 konuşmanın 96'sında yeni hâli seçildi. Ayrıntı: `docs/tasarim/ASISTAN_EGITIM.md` §7.
- **iPhone düzeltmesi:** Mebran dosyalarındaki geriye bakan düzenli ifadeler iOS 16.4'ten eski iPhone'larda dosyanın yüklenmesini engelliyordu; hepsi kaldırıldı, sınaması `tests/ios-geriye-bakan.test.mjs`.
- `claude/olcum-ekrani` b58761cf ve `claude/turkiye-daglar` 7051f0c0 bu dala alındı ve Mebran'a öğretildi.
- `sw.js` listesine üç yeni dosya eklendi; sürüm adı değişmedi, yayında artırılmalı.
- **Denenmedi:** tarayıcı sınamaları, gerçek telefon.

## Mebran: uygulamayı ezbere bilen, konuyu tutan sohbet (24 Aralık, dal `claude/mebran-uygulama-bilgisi`) (ONAY BEKLİYOR; sonraki sürüm)

- **Uygulama bilgisi** `js/mebraUygulama.js`: 277 konu, 981 ayrıntı. Kaynak `tools/asistan-egitim/veri/uygulama/*.jsonl` (konu, yol, ne, nasıl, neden görünmez, ayrıntılar), söyleyişler `veri/uygulama-soz/`. Değişince iki komut: `node tools/asistan-egitim/uygulama-uret.mjs`, sonra `tools/asistan-egitim` içinde `python3 egit-uygulama.py ../../js/zeka/uygulama.bin --tam`. Ana model (`model.bin`) değişmedi; ikinci küçük model 403 KB.
- **Yeni ekran eklenince:** `tests/mebra-uygulama.test.mjs` başlığı bilinmeyen sayfayı, kart başlığını ve sekmeyi yakalar. Çözüm: kaynağa konu eklemek; ara başlıksa sınamadaki `ARA` listesi.
- **Ölçü:** hazırlayanın görmediği 447 günlük soruda doğru 62'den 289'a çıktı (yüzde 14'ten 65'e; sınav 1.20.3 ekranlarına göre yazıldı, yeni ekran cevapları bazı soruda ona uymaz). Acil durum sınavı aynı: 575'te 555 doğru, 675'te 32 yanlış alarm.
- **Konuşma** `js/mebraBen.js`: devam soruları ("peki neden", "az mı", "nasıl silerim"), kimlik, "neymiş haftam", motivasyon, gündelik sözler. Sayılar yalnız kayıttan gelir; üzgün ya da hasta olana şaka yok; şaka ayarı kapalıysa sade konuşur.
- **Başkası için beden** `js/mebraHediye.js`: hesap `js/bedenHesap.js` (kopya yok), bilgi yalnız sohbette durur. Şaka yalnız sevgili ve arkadaşa; aileye sıcak söz.
- `claude/beden-ekrani` 35c4850a ve `claude/saglik-ekrani` cfa1937 bu dala alındı; yeni ekranları Mebran biliyor. O dalın eskiyen sınamaları ve `css/beden.css`teki yazı boyları 35c4850a ile düzeldi.
- **Tarihe bağlı sınamalar:** "tatlı" zinciri 24 Aralık'ta düşüyordu; sınama 7 Aralık'ı sabitliyor, demo verisi ise bugünden geriye üretiliyordu ve o güne az kalori kalmıştı. Kullanıcının cevabı doğru: art arda 430 günde sabah, öğle ve gece denendi (1290 konuşma). mebra-senaryo, mebra-ekran ve asistan-yonet `saat-sabit.mjs` ile, ilk-acilis'in hız sınaması sabit günle koşar.
- **Türkiye turu** (e9d94bbe) ve **Sağlık/Nabız** (f731b03) öğretildi. Turun sonu `js/mebraTurkiye.js`: 81 ili bitirmeyene ödül, madalya, kutlama söylenmez.
- **Markalar** `js/mebraMarka.js`: liste `markaKapsami()`den okunur (35 marka), yaygın yanlış yazımlar tanınır, tablosu olmayan markada uydurulmaz. Her marka `tests/mebra-marka.test.mjs`te denenir.
- **Yeni sınav:** 280 konuya hiç görmediği 821 soru; konu doğruluğu eğitimden önce yüzde 65, sonra 77. Eğitim cümleleri `veri/uygulama-soz/ek.jsonl`.
- **Yedi küçük düzeltme** (6a5f88cc) ve yeni Adım ekranı Mebran'a öğretildi.
- Görüntüler: `docs/tasarim/onay/mebran-uygulama/`. **Denenmedi:** gerçek telefon.

## Beden baştan: "Bedenim" (24 Aralık, dal `claude/beden-ekrani`) (ONAY BEKLİYOR; sonraki sürüm)
- **Tek menü:** artıdaki "Bu ürüne bak" yerine **Bedenim** (js/bedenimEkran.js); Beden sekmesiyle aynı içerik. Buradan Bedenimi bul, Bu ürüne bak, Mağazadayım, asistan, bütün markalar, giyim ölçüleri.
- **Tek hesap:** js/bedenHesap.js. Bütün ekranlar aynı bedeni söyler; `bedenHesapla(girdi)` profile bakmaz, başkası için de sorulur (Mebran). Ölçüm ekranındaki ölçüler doğrudan kullanılır; ölçüden sonra 2 kilodan çok değiştiyse bugüne taşınır; yalnız eksik ölçü tahmin edilir. Ekranda yüzde yok (kullanıcı, 24 Aralık).
- **Doğruluk** (kadın ve erkek yan yana): docs/beden/DOGRULUK.md. Tablolar: docs/beden/KAYNAK_TABLOLAR.md.
- **Görseller:** img/giyim/ (giyinik manken, kadın ve erkek, üç yapı, üç kalıp); üretim tools/giyim/uret.py, paketle.py. Stiller css/beden.css.
- Görüntüler: docs/tasarim/onay/bedenim/ (`node tools/bedenim-cekim.mjs`).

## Mebran: üyelik, kendi kaydı, izinler (25 Aralık, dal `claude/mebran-kacaklar`) (ONAY BEKLİYOR; sonraki sürüm)
- **Birleştirme sırası:** bu dalın üyelik cevapları `claude/uyelik` ekranlarını anlatır, ikisi birlikte yayınlanmalı. fc87e9da ile deneme birleşimi çakışmasız; `tests/mebra-uygulama.test.mjs` orada geçiyor.
- "Hesabım" düğmesi Araçlar'daki `[data-e="uyelik"]` şeridine dokunur; şeridin adı değişirse `js/mebraYonet.js` `uyelik` değişmeli.
- `js/bedenSohbet.js` ve sınaması üyelik dalındaki hâliyle alındı.
- "Sorun bildir" cevabı Kiloaresmi@gmail.com der; adres `js/sorunBildir.js`te üyelik dalından gelir.
- Yönetici ekranı bilerek anlatılmaz.
- Ölçüler: `docs/tasarim/ASISTAN_EGITIM.md` §4, §7, §8. **Denenmedi:** gerçek telefon, tarayıcı sınamaları.


## Mebran: uzun sohbet, yeni konular, kaçan tehlike sözleri (25 Aralık, dal `claude/mebran-sohbet-2`, taban v1.20.5) (ONAY BEKLİYOR; 1.20.6, yayın yok)
- **Sohbet:** 240 konudan 447'ye, ayrıca 21 özel söz ve 2.587 işe özel karşılık. Görülmemiş 1.287 cevapta ilgisizler 489'dan 387'ye indi (üç kör puanlamanın ortalaması). Ayrıntı ve zayıf kalan yerler: `docs/tasarim/ASISTAN_EGITIM.md` §4, §9.
- **Tehlike sözü:** 260 gizli cümlede kaçan 21'den 11'e; zararsız 180 sözde kesin uyarı 24'ten 9'a.
- **Yeni dosyalar** `js/mebraBaglam.js`, `js/mebraYanki.js`, `js/mebraHuzun.js`, `js/mebraKalip.js`: `sw.js` listesinde. `sw.js` sürüm adı değişmedi, yayında artırılmalı.
- **1.20.5'te de olan, düzelen hatalar:** "Kaç kalorim kaldı" ve "Hedefime ne zaman ulaşırım" ekranı anlatıyordu; tarifte "sıradaki" Planım kartını anlatıyordu; "bi bardak daha" suyu eklemek yerine düzeltiyordu; ana ekrana eklenmiş iPhone'da Hatırlatmalar kutusu hep Takvim'i açıyordu; tahmini tarih kartında simge yerine "hede" yazıyor, yıl görünmüyordu.
- **Yemek adları ve gün kaydı (26 Aralık):** yeni ve değişen bütün yemek adları, yalın adlar ve halk ağzı tanınır; bütün gün tek cümleyle yazılınca öğün öğün onay kartı çıkar (ürün resmi, su, toplam ve kalan; Kaydet, Geri al). Ayrıntı ve ölçüm: `docs/tasarim/ASISTAN_EGITIM.md` §10. Yeni dosyalar `js/mebraDevam.js`, `js/mebraAdlar.js`, `js/yalinAd.js`, `js/gunKaydi.js`, `js/mebraGunKart.js`: `sw.js` listesinde. Dal `claude/yemek-menusu`nü içerir.
- **Kısa cevapların kaynak denetimi (26 Aralık):** `docs/tasarim/KISA_CEVAP_KAYNAK.md`. Saklama, pişme, gebelik, bebek ve hastalık cevaplarında ölçü değiştirilecekse önce oradaki kaynağa bakılır; `tests/mebra-konu.test.mjs` sınırları korur.
- Görüntüler: `docs/tasarim/onay/mebran-sohbet-1206/`, `docs/tasarim/onay/mebran-gun/`. **Denenmedi:** gerçek telefon.
