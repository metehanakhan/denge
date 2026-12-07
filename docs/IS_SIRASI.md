# İş sırası (koordinatör yazar, A okur)

Bu dosyayı koordinatör yönetir. A buradan okur ve sırayla yapar. Ayrıntı her maddede adı geçen notta: `docs/KOORDINATOR_NOTLARI.md` ve `docs/DENETIM_8.md`.

## Döngü (A için, her iş bitince)
1. İşi bitir, kapıları koş (birim, duman, `hikaye-tasma`, taşma, K8, gizlilik), commit'le.
2. Bu dosyada maddenin başına `[HAZIR <commit>]` yaz. Notlara 5–10 satırlık rapor ekle; önce/sonra görüntülerinin yolu da raporda olsun.
3. Bu dosyayı yeniden oku. Koordinatör yeni madde eklemiş ya da sırayı değiştirmiş olabilir. İlk `[ ]` maddeye geç.
4. Kullanıcıdan doğrudan görev gelirse önce bu dosyanın "Kullanıcı görevleri" bölümüne kullanıcının sözleriyle yaz, sonra sıradaki işe devam et. Kullanıcı "şimdi yap" demediyse sıraya koordinatör karar verir.
5. Koordinatör `[KABUL]` ya da `[DÜZELT: …]` yazar. `[DÜZELT]` gelen madde sıranın en başına geçer.
6. **Gönderim yok:** push, etiket ve APK yalnız bu dosyada "GÖNDER" maddesi varsa yapılır. Kalıcı sürüm yalnız "KALICI GÖNDER" satırıyla çıkar (aşağıda, kullanıcının 6 Aralık kararı).
7. Sıra boşalırsa dur ve notlara "SIRA BOŞ" yaz. Kendi kendine iş icat etme.

## Değişmez kurallar
- Kullanıcının adı, e-postası ve gerçek beden ölçüleri hiçbir dosyaya, teste, görüntüye ya da commit'e girmez. Yalnız `tools/profiller.mjs`.
- `yerel-gecmis` dalı asla gönderilmez. `--all`, `--tags` ve `--mirror` kullanılmaz.
- Her görünür değişiklik için önce/sonra görüntüsü alınır: 360/390/412 px, iki tema, `yeni` ve `demo` profili.

## Sıra
Koordinatör kararı (6 Aralık 00:45): 30 günlük yolculuk denetimindeki P0-1 güvenlik sorunu olduğu için en başa alındı. Kalan P0'lar 1.15.0'dan önce, P1'ler anlatım cilasından sonra yapılır.

0. [HAZIR ae95af2, main birleşme 7130a3d] [KABUL 05:20, koordinatör: main çalışma ağacında sira0 34/34, hamile-tarama temiz; hamile profili 360/412 iki temada 5 sekme çekildi: açık, "kaldı", "aşma", kilo hedefi, hız, varış yok; "Doktorunla belirlediğin plan" kartı ve Daha profil kartı doğru. Ek bulgular 0b'de] **GÜVENLİK, P0-1: hamilelik ve emzirme.** Not: "Şef — 30 GÜNLÜK YOLCULUK DENETİMİ".
   - Hamilelik ya da emzirme seçiliyse `plan()` kalori açığı vermez: hedef = harcama.
   - "Hedefi aşma" türü görevler, kilo hedefi ve hız seçimi gösterilmez; görevler kayıt odaklı olur.
   - Hedefe yolculuk ve tahmini varış gizlenir, yerine "Doktorunla belirlediğin plan" satırı gelir.
   - Kurulumda bu seçenekte hız ekranı atlanır ve plan ekranında "kilo vermeye yönelik hedef koymuyoruz" cümlesi yer alır.
   - Seçenek main'de (1.14.x) de varsa düzeltme main'e girer ve v1.14.2'ye dahil olur; yoksa yalnız on/1.15.0.
   - Birim testleri: hamile, emziren ve ikisi birden; 1., 2. ve 5. hafta.
   - Kabul: hiçbir ekranda bu kullanıcıya açık, "kaldı", "aşma" ya da kilo hedefi görünmez. Önce/sonra görüntüsü bu profil için (profiller.mjs'e `hamile` profili eklenir).
0b. [HAZIR main c93c739 → birleşme 0854d25; on/1.15.0 2640723 → birleşme 39d8629] [KABUL 08:50, koordinatör: main 0854d25 bulutta; sira0 41/41, hamile-tarama temiz; hamile profili 360/412 iki temada: oruç kartı yerine gerekçe satırı, Ölçüm'de yağ oranı ve bel hedefleri yerine "geçerli değil" satırı, İlerleme'de bel kartı yok, kuvvet programında "Başlamadan önce doktorunla konuş." H5/H6 on/1.15.0'da, tam teftişte bakılacak] **[DÜZELT 05:20] GÜVENLİK EKİ, hamile ve emziren kullanıcı (main; sonra on/1.15.0'a birleştir).** Koordinatörün hamile profili çekiminde bulundu. v1.14.2-on bunu bekler.
   - H1 (engelleyici): Daha'daki **Aralıklı oruç** kartı kayıt modunda gösterilmez (hamilelikte ve emzirmede oruç önerilmez). Yerine tek satır: "Hamilelik ve emzirmede aralıklı oruç önerilmez." Oruç sürüyorsa kayıt moduna geçişte durdurulur. Ramazan modu da aynı kurala uyar; Modlar'da Ramazan seçeneği kayıt modunda kapalı ve gerekçeli.
   - H2: Ölçüm'de **Vücut kompozisyonu** (yağ oranı), "Bel / boy oranı 0,5'in altı hedef" ve "Bel / kalça oranı 0,85 altı hedef" kayıt modunda gizlenir. Yerine: "Hamilelikte bel ve yağ oranı ölçütleri geçerli değil." İlerleme'deki "Ölçü değişimi: Bel" kartı da gizlenir. Ölçü girişi açık kalır.
   - H3: **Ev kuvvet programı** "Şimdi başla" öncesi kayıt modunda bilgi satırı: "Başlamadan önce doktorunla konuş." Program kendiliğinden başlamaz; görevlerde kuvvet günü yoktur.
   - H4: Hikâyeler ve bilgi kartlarında yağ oranı, bel hedefi ve oruç konulu kartlar `KAYIT_DISI_KARTLAR`'a eklenir. `hamile-yasak.mjs` listesine "oruç", "16:8", "yağ oranı", "bel / boy" eklenir ve tarama yeniden temiz çıkar.
   - Testler: sira0.test.mjs'e H1–H4; önce/sonra görüntüleri hamile profili, 360/390/412, iki tema (`docs/tasarim/onay/sira0b/`).
   - (1.15.0'a, engelleyici değil) H5: Kurulumda sağlık sorusu hedef kilo ve "neden" ekranlarından önce sorulsun; hamilelikte hedef kilo ekranı hiç açılmasın. H6: Hamilelikte ve emzirmede Öğünler çubuğundaki harcama çizgisi "sınır" gibi okunuyor; çizgi kalksın, yalnız soluk "Harcaman ≈N kcal" yazısı kalsın.
1. [HAZIR 3f09a65] [KABUL 03:40, koordinatör: main 0509b155 üzerinde hikaye-tasma 3.288 kart temiz; rehber-saat oklu ve alt yazısız; akşam 2. kartı liste; adım hedefi demoda fark 500 adım, iki çizgi doğru] **v1.14.2 düzeltmeleri (main):** T1, T2 ve "aksam" 2. kart. Not: "AÇIK — v1.14.2-on ONAYI BEKLETİLİYOR".
   - T1: rehber-saat 1. kartında alt yazıyı kaldır; numaralar yerine oklar.
   - T2: adım hedefi kartında hedef ≈ ortalamaysa tek çizgi ve "hedefin ≈ ortalaman".
   - "aksam" 2. kart: kabarcık yerine B kuralına uyan çizim.
   - Sonra main'i on/1.15.0'a birleştir.
2. [HAZIR 7c7bd3e, birleşme 97f9e4b] [KABUL 07:15, koordinatör: on/1.15.0 82d7991 bulutta; sira2-tarayici E1 tuşlama ve T4/T5 yerleşimi yeşil, E2 senaryoları yeşil] **1.15.0 düzeltmeleri (on/1.15.0):** T3, T4 ve T5. Not: "AÇIK: DENETİM 8 PAKET 2 TEFTİŞİ".
   - T3: kuvvet hikâyesi gün sayısı programdan okunsun.
   - T4: 360 px'te profil kartının alt satırı.
   - T5: Öğünler'de öğrenme haftası hizası.
   - (A ekledi, Paket 2 birleşik K3 engelleri) E1: C47 saat girişi "830" gibi üç rakamı kabul etsin, sessiz geri dönüş yerine işaret; yazma ve yapıştırma aynı kural. E2: C31 öğrenme cümlesi gerçek güven koşuluna göre (yanlış "1 gün daha" sözü yok). E3 = T5.
3. [HAZIR cf76d1e, birleşme faf9df8] [KABUL 07:15, koordinatör: sira3 testleri yeşil; Bugün görev satırı tarti-7 ve demo profillerinde saatle doğru] **30 günlük yolculuk P0-2, P0-4, P0-5 (on/1.15.0):**
   - P0-2: Görevler saate göre sıralansın. Gün sonu görevi sabah görevini saklamasın: sabah 05–11 arası tartı önce, akşam görevi 17'den sonra.
   - P0-4: Haftalık bütçe öğrenme haftası günlerini saymasın. Bütçe haftası 2. haftanın ilk günü başlar.
   - P0-5: `erkenYanit` eşiği planın beklediği hıza göre olsun (beklenen kaybın %50'si); sabit %2 kalksın. Şeker ilaçlı ve yumuşak açıklı kullanıcıda yanlış uyarı çıkmasın.
   - Her biri için birim testi ve sahte tarihli senaryo.
4b. [HAZIR c9023d0, on/1.15.0 birleşme 25514b9, on/1.16.0 7e599cb] **[DÜZELT 07:15] C28 program alt sayfası, 360 px (on/1.15.0).** Koordinatörün temiz bulut koşusunda `denetim8-tarayici` C28 düştü: "yeni koyu 360: program alt sayfasında düğmeler ayrı sırada (64)". Ölçü: "Baştan başlat" 117 px, "Görev kartını gizle" 182 px, kap 310 px. Aradaki boşlukla birlikte 1 px taşıyor; sonuç yazı tipi ölçüsüne göre değişiyor, A'nın makinesinde geçiyor. Ekranda "Baştan başlat" solda yalnız bağlantı, düğme bir alt satırda sağda kalıyor.
   - Düzeltme: iki eylem her yazı tipinde aynı satıra sığsın, en az 16 px pay kalsın. Öneri: "Görev kartını gizle" yerine "Kartı gizle", ya da ikincil eylemi metin bağlantısı yapıp iki öğeyi `space-between` dizmek.
   - Test, yazı tipinden bağımsız payı da denetlesin (`toplam genişlik ≤ kap − 16`).
   - Önce/sonra: 360/390/412, iki tema, yeni ve demo.
4. [HAZIR 0f96ca4, birleşme 82d7991] [KABUL 07:15, koordinatör: 360×640 ve 412×915, yeni/demo/tarti-7, iki temada Bugün çekildi; görev satırı göstergenin hemen altında, Adım/Su'nun üstünde, tek satır ve işaretli. P2 (Sıra 10'a): Gün teması 360×640 yeni profilde kartın alt 26 px'i menü altında] **P0-3, Bugün düzeni (tasarım kararı verildi):** "Bugünün görevi" kartı göstergenin hemen altına, Adım/Su kartlarının üstüne gelir. Kart tek satırlık ince tasarım: simge, görev, sağda işaret. Tamamlanınca 2 sn içinde kendiliğinden küçülür. Önce/sonra 360/390/412, iki tema.
5. [HAZIR 8cec856, on/1.16.0] [KABUL 07:15, koordinatör: koc-paketi testi 5/5; 19 tarifin kcal ve makrosu KOC_PAKETI §1 tablosuyla birebir; asma yaprağı FDC 169393 lif ve sodyum doğrulaması yerinde; dürüm ve lahmacun kartları iki temada çekildi, karşılaştırma dürüst ("hafif değil: 20 kcal fazla"). P2: açık temada 360 px'te "Tarif 1 porsiyon" kutusu iki satıra kırılıyor, koyu temada kırılmıyor] [A'DA KALIYOR, 05:20 koordinatör: ajan aa8a0 `sira5/hafif-tarifler`de zaten çalışıyor; veri ve tarif işi onda biter. G penceresi bu 19 tarife yalnız fotoğraf ve görsel sayfa ekler (G3)] **KOÇ PAKETİ 1, popüler hafif tarifler** (`docs/besin/KOC_PAKETI.md` §1; dal `on/1.16.0`, ayrı ajanla paralel başlanabilir).
   - 4 yeni malzeme (USDA, kaynaklı) ve 19 tarif.
   - Tarif kartında "neden hafif" satırı ve karşılaştırma.
   - Birim testi: her tarifin porsiyon kcal'i belgedeki tablonun ±2 kcal içinde.
   - Haftalık menü yeni tarifleri de kullanır.
6b. [HAZIR a107ebc, on/1.16.0 birleşme ff33847] **[DÜZELT 09:05] Planım ekleri (on/1.16.0).**
   - (a) **Tek kaynak adım hedefi:** 60 yaş üstünde plan 8.000 adım derken Adım kartı 10.000 gösteriyor. Adım kartı, görev ve plan aynı `adimHedefi()`'nden okusun; 60 yaş üstünde 8.000 (Paluch 2022: 60 yaş üstü 6.000–8.000). Testte 59 ve 61 yaş.
   - (b) **K8 kararı:** Bugün'deki plan satırı simge ve sayıya iner, en çok 4 kelime (ör. yürüyüş simgesi "30 dk", su simgesi "2,5 L"); 120 kelime sınırı değişmez. K8 kapısına 1.–30. gündeki dolu bir kullanıcı profili eklenir (ör. `yolculuk-15`); o profil de ≤ 120. `tarti-30` 181 ayrı sorun, Sıra 9'a P1 olarak eklenir.
   - (c) 30 gün takviminde ay geçişinde ay adı ("23 Eki", "1 Kas"). Lejanda "yapıldı / yapılmadı / bugün" anahtarı.
   - (d) Plan bittikten sonra (demo 46. gün) gün sayfası çağrısı sessizce hiçbir şey yapmıyor. "30 gün tamam" sayfasını açsın.
   - Önce/sonra: 360/390/412, iki tema, demo/yeni/hamile/60+.
6. [HAZIR 690dd6e, on/1.16.0] [KABUL 09:05, koordinatör: sira6 ve dersler 20/20; 30 gün takvimi, gün sayfası (yeni, hamile) ve Bugün 360 px'te çekildi. Hafta adları, su ve uyku satırları, hamilede "Doktorunla belirlediğin yürüyüş" ve kuvvet yok: doğru. Ekler 6b'de] **KOÇ PAKETİ 2, Planım (30 günlük rutin)** (§2).
   - `planGunu()`: öğün, su, adım, hareket (kuvvet / yürüyüş / dinlenme, dakika), ölçüm, uyku, günün dersi.
   - Bugün'de "Bugünün planı" satırı ve "30 gün" takvim ekranı.
   - Güvenlik kuralları §2.3.
   - 30 günün birim testleri.
   - Önce/sonra: yeni, demo, hamile ve tarti-30 profilleri.
7. [HAZIR cbb26a0, on/1.16.0 ffc3152 + plan bağlantısı 0de9cf2] [KABUL 09:05, koordinatör: "Porsiyon gözü" ve "Ekmek ve pilav" dersleri gün sayfasında; sayılar foods.js ile tutarlı (avuç ızgara tavuk 110 g 182 kcal, yumruk bulgur pilavı 150 g 225 kcal), "Bugün dene" satırı tek ve yapılabilir] **KOÇ PAKETİ 3, mutfak ve beslenme dersleri** (§3).
   - 15 ders; sayılar foods.js'ten hesaplanır.
   - `hikaye-tasma` temiz olmalı.
   - Planın "günün dersi" alanına bağlanır.
   - Sürüm: Koç paketi 1.16.0'a girer, 1.15.0 kalıcı sürümünü bekletmez.
8. [BİRLEŞTİ on/1.15.0 a718721 + düzeltmeler 25bd08c, a3f723e; on/1.16.0 a8a2a05; kart kart teftiş bekliyor] [HAZIR d8104cd, dal claude/anlatim-cilasi-e6d14b] [TEFTİŞ BEKLİYOR 09:55, koordinatör: dal eski on/1.15.0 tabanında (d5ffdca7; Sıra 2, 3, 4 ve 0b yok). Önce on/1.15.0 39d8629 ve sonrasına birleştirilsin; hikayeCizim, hikayeler ve views/* çakışmaları anlatım tarafı korunarak, güvenlik (KAYIT_DISI_KARTLAR, hamile-yasak) tarafı ezilmeden çözülsün. Birleşmeden sonra hamile taraması, hikaye-tasma --a1 ve K8 koşulsun. Koordinatör kart kart teftişi birleşmiş uçta yapar. Veri düzeltmeleri (küp şeker 2,8 g, yemek kaşığı yağ 13,5 g) uygun] **Kullanıcı görevi: anlatım cilası** (`anlatim-cilasi` oturumu). Bitince "ANLATIM CİLASI — ONAY BEKLİYOR"; koordinatör kart kart teftiş eder.
9. [HAZIR 8841f01, birleşme e90c985] **30 günlük yolculuk P1 (12 madde):** Denetim notundaki sırayla, ayrı commit'ler. Önce aynı ekranda iki adım hedefi ve ölçü gününün üç yerde farklı olması (tutarlılık), sonra kalanlar.
10. [HAZIR 7ceaacf; yalnız on/1.16.0'a birleşti 26e4680, on/1.15.0'a girmedi (hedef 1.15.1)] **Denetim 8 Paket 3 (P2 cila):** `DENETIM_8.md`'de "(P2)" etiketli maddeler, iki teftiş notundaki P2 listeleri ve 30 günlük denetimin P2'leri. Hedef 1.15.1.
11. [HAZIR ff3a574 (is/c)] **F7:** Kalan altı kalıp ve kartlar (`is/c`).
12. [ ] **Ajan görevleri teftişi (koordinatör):** "Ajan görevleri" bölümündeki her işin kapsamı ve sonucu.

### Sonraki dalga (koordinatör planı, 6 Aralık 01:55): Sıra 12'den sonra ya da boşta kalan ajanlar için
Sıra boşalmasın diye eklendi. Bir ajan boştaysa ve yukarıdaki maddeler başka ajanlarda sürüyorsa buradan, aynı dosyalara dokunmayan bir iş al. Her biri ANA_PLAN'daki tasarımıyla yapılır; tasarım onayı koordinatörde.

13. [HAZIR 6d3e877, on/1.16.0 birleşme 63a2904] **1.16.0 Z2, İlerleme sekmeleri** (ANA_PLAN §3.1 ve §3.1a): Özet / Kilo / Beslenme / Vücut; sekme başına ≤ 220 kelime.
14. [HAZIR f0fa62b, on/1.16.0 77b8468] **1.16.0 Y6, dışarıda ya da misafirlikte yemek** (§3.2). Koç paketi dersi 8 ("Dışarıda yemek") ile aynı veriyi kullanır.
15. [HAZIR ce11a10, on/1.16.0 birleşme 50c03b1; son commit'te HAZIR yazısı yok, ajan raporu notlarda] **1.16.0 Y7, bakımda +2 kg erken uyarı** (§3.3).
16. [ ] **[A YAPAR, 22:40: koordinatör girdisini A hazırlar, aşağıdaki "Gece işleri" A3] 1.16.0 Z4a, adım eğilimiyle hızlanan harcama** (§3.7). Koordinatör girdisi (`referans.py` ve vektör) gelene kadar yalnız arayüz iskeleti ve testler.
17. [BİRLEŞTİ b859e40 → on/1.16.0 7eb7475] **1.16.0 Z6-F2, kalan 11 gövde ölçüsü klibi** (§3.5).
18. [HAZIR 884b69c, on/1.16.0 7eb7e6a] **1.16.0 Z6-F4, ürüne göre beden** (§3.4).
19. [ ] **[A YAPAR, 22:40: listeyi A hazırlar, "Gece işleri" A2] 1.16.0 Z5, yemek listesi +150** (§3.6). Koordinatör `docs/besin/LISTE_Z5.md`'yi teslim edince başlar; o zamana kadar bekler.
20. [BİRLEŞTİ 2af1424 → on/1.16.0 52435b9] **1.15.1 Gizlilik, yapay örnek kilolar (koordinatör kararı, gerekçe yalnız koordinatörde):** `js/demo.js`, `tools/profiller.mjs` ve testlerdeki 120 kg başlangıç kilosu yerine yapay 114 kg kullanılır; §4 referans değerleri, beklenen test sayıları ve önce/sonra görüntüleri buna göre yeniden üretilir. Yeni değer de gerçek bir kişiye ait olmamalı. 1.15.0 kalıcı sürümünü bekletmez.

Kurallar:
- Gece çalışırken kullanıcıya soru sorulmaz. Karar gerekirse en güvenli seçenek yapılır ve gerekçesi rapora yazılır.
- Push, etiket ve APK yok; yalnız "GÖNDER" satırıyla.
- Aynı anda en çok 3 kod ajanı çalışır (makine yükü duman testini kırıyor).

## G penceresi: Görsel tarifler (ayrı Claude Code oturumu, kullanıcı 6 Aralık 03:36'da açtı)
Kullanıcı önceliği. Yalnız bu iş. A bu maddelere dokunmaz; G de A'nın sırasına dokunmaz. Döngü, gizlilik ve gönderim kuralları yukarıdakilerle aynı. Rapor notlara "G —" başlığıyla yazılır.
- Dal: `gorsel/tarifler`. Taban: `on/1.15.0`'ın son ucu; her gün bir kez on/1.15.0'dan alır. Dokunduğu dosyalar: `foods.js` (yalnız yeni malzemeler ve görsel alanları), `tarifler.js`, tarif ve besin ayrıntı ekranları, `img/yemek/`, `img/malzeme/`, `docs/gorsel/`.
- G1. [HAZIR 4aee4da] Liste: `docs/gorsel/LISTE.md` (tarifli ve fotoğraflı kayıtlar). Fotoğraf kaynak kuralları: KOC_PAKETI §5.2.
- G2. [KABUL 16:40, koordinatör: 8/10 fotoğraf eşleşiyor, set tek tip, zeminler onaylı, ayrıntı sayfası çok iyi; düzeltmeler G2b'de] [HAZIR 67174de, on/1.15.0'a birleşti 1997562 (kullanıcı "uygula artık"); G PİLOT — ONAY BEKLİYOR, rapor notlarda] Pilot 10 yemek: fotoğraf, malzeme, hazırlanış, ±%10 hassasiyet testi, yeni besin ayrıntı sayfası (§5.1, §5.5). "G PİLOT — ONAY BEKLİYOR".
- G2b. [HAZIR 536bbf6, on/1.15.0'a birleşti baf67e6 (A); on/1.16.0'a A alıyor. (a)(b) fotoğraf bulunamadı → tabak çizimi, EKSIK.md; (c) ev ölçüsü kuralı + ±%15 testi 1/2/tam porsiyon; (d) tabak kadrajın %92'si; zeytinyağı 13,5 g/yk. Önce/sonra: `docs/tasarim/onay/gorsel/g2b/` (gorsel/g2b'de, ayrı commit)] **[DÜZELT 16:40] Pilot düzeltmeleri (gorsel/tarifler, sonra on/1.15.0'a birleştir).**
  - (a) **Eşleşmiyor: baklava.** Fotoğraf cevizli tek dilim, kayıt fıstıklı. Fıstıklı baklava fotoğrafı bul (üstten, tabakta, yeşil fıstık görünür). Bulunamazsa EKSIK.md'ye yaz ve tasarlanmış yer tutucu kullan.
  - (b) **Eşleşmiyor: zeytinyağlı taze fasulye.** Fotoğrafta domates ve soğan yok, koyu yeşil ve otlu; makarnaya ya da pesto soslu fasulyeye benziyor (Pexels başlığı da "pasta"). Türk usulü fotoğraf gerekiyor: domates ve soğanla, kırmızımsı sosla, yassı fasulye. Bulunamazsa EKSIK.md.
  - (c) **Ev ölçüsü yuvarlaması yanlış.** `olcuOlcekle` küçük kesirleri ¼'e yuvarlıyor. Örnekler (1 porsiyon): Kısır'da bulgur 33 g için "¼ su bardağı + ¾ yemek kaşığı" yazıyor; bu ≈ 47 g, %40 fazla. Mercimek çorbasında mercimek 31 g için "¼ su bardağı + ½ yemek kaşığı" yazıyor; bu ≈ 54 g, %70 fazla. Kural:
    - su bardağı kesri ¼'ün altındaysa yemek kaşığına çevir (1 su bardağı = 16 yemek kaşığı);
    - yemek kaşığı ½'nin altındaysa tatlı kaşığına çevir;
    - sonuç ½'lik adımlarla yazılsın, ör. "2,5 yemek kaşığı".
    - Test: her malzemede, ölçeklenen ev ölçüsünün gram karşılığı gram sütununa ±%15 içinde olsun. 1, 2 ve tam tarif porsiyonlarında bütün pilot tarifler denetlensin.
  - (d) **Sayfa başında tabak kesiliyor.** 16:10 kırpmada kısır ve mercimek tabağının üstü ve altı kesik. Sayfa başında tabak bütün görünsün: tabak yüksekliği kadrajın en çok %92'si, kalan alan zemin dokusuyla dolsun. Kare küçük resim aynı kalır.
  - (e) Malzeme satırlarındaki harf daireleri ("B", "D") G5'e kadar kalır, sorun değil.
  - Önce/sonra: 3 tarif, 360/412, iki tema.
- G3. [KISMEN 0167fcc: ızgara, kapak, adım adım; 19 tariften 6'sı fotoğraflı; kalan 13 için uygun fotoğraf henüz bulunmadı] KOÇ PAKETİ 1'in 19 tarifine fotoğraf ve görsel tarif sayfası. **Tarif ve malzeme verisini A'nın Sıra 5 ajanı (`sira5/hafif-tarifler`) yazıyor; G veriyi yeniden yazmaz.** O dal birleşince üstüne kurulur. Fotoğraflar §5.2 "tek tip set" kuralına uyar.
- G4. [KISMEN: 140/140 tarif; G PARTİ 1–5 (48 fotoğraflı) e35f7db, 6827ef0, 7818693, debf9cd, 1e1efc7 — ONAY BEKLİYOR; fotoğraf bekleyen 92, EKSIK.md; "Yaptım" d52dc20 ile kullanıcı kendi fotoğrafını ekleyebilir] Kalan yemekler 30'arlı partilerle, her parti "G PARTİ n — ONAY BEKLİYOR".
- G5. [KISMEN a9d8344: Fotoğraf kaynakları sayfası, emoji, malzeme seti 30/109 (en sık malzemelerin çoğu; ayçiçek yağı, salçalar, peynirler, bulgur için temiz aday yok)] Tek malzeme fotoğrafları (ortak set) ve "Fotoğraf kaynakları" sayfası; 4 emojinin değiştirilmesi.

## Kullanıcı görevleri
(A buraya kullanıcının verdiği görevleri tarih, saat ve kullanıcının sözleriyle yazar. Bu akşam açılan `claude/anlatim-cilasi-e6d14b` çalışma kopyasının görevi de buraya yazılsın.)

Saatler Türkiye saati (sohbet kaydının zaman damgasından).
- [HAZIR 1997562] **6 Aralık (G penceresi)** · "projeye uyguladın mı resimleri ? uygulamadıysan uygula artık" → `gorsel/tarifler` (G1, G2 pilotu) on/1.15.0'a birleştirildi. Push, etiket ve APK yok; yayın koordinatörün GÖNDER satırını bekler. Koordinatör 1.15.0 teftişinde bu ekranı da görür; reddederse birleşme geri alınır.
- [HAZIR] **5 Aralık 14:05** · "pencerelere görevlerini bildir geliştiryoruz" → çalışan ajanlara görevleri bildirildi; iş devam etti.
- [HAZIR] **5 Aralık 14:07** · "Evet, temizle" (geçmiş temizliği ve force push onayı) → yapıldı; koordinatör "GEÇMİŞ TEMİZLİĞİ KABUL" yazdı. Kullanıcıya kalan: GitHub Destek talebi (`../eski-commitler.txt`).
- [ ] **5 Aralık 23:14** · "ne durumdayız geliştirme var mı hintler gitti yerini daha profesyonel anlatılar aldı mı tüm anlatımlar aynı gözüküyor herbizi özel olmalı konuyla alakalı olmalı özen gösterelim görev ver bir pencereye işi sadece o olsun detayları mükemmeleştirmek olsun amacı"
  - Ayrı oturum açıldı: `anlatim-cilasi` (çalışma kopyası `.claude/worktrees/anlatim-cilasi-e6d14b`, dal `claude/anlatim-cilasi-e6d14b`, taban `on/1.15.0` d5ffdca).
  - Görevi: bütün (?) anlatımlarını kart kart incelemek (envanter `docs/tasarim/onay/anlatim/ENVANTER.md`); her konuya kendi, gerçek veriye dayanan çizimini yapmak (uydurma sayı yok); koç dilinde kısa metin; A1 0 px ve `hikaye-tasma` temiz; önce/sonra görüntüleri; notlara "ANLATIM CİLASI — ONAY BEKLİYOR". Push yok.
  - Durum (6 Aralık 00:40): çalışıyor, henüz commit yok.
- [ ] **5 Aralık 23:20** · "sende boş durma amacına hizmet ediyormu bak proje ne eksikse gider"
  - Yapılan: koordinatörün 1.14.2 koşulları (Sıra 1) başlatıldı; "amaca hizmet" denetimi için 30 günlük yeni kullanıcı yolculuğu ajanı açıldı (aşağıda, Ajan görevleri).
  - Denetim sonucu notlarda "Şef — 30 GÜNLÜK YOLCULUK DENETİMİ" başlığında: 5 P0 (biri güvenlik: hamilelikte kalori açığı), 12 P1, P2 listesi. **Sırasını koordinatör belirler**; A kendi kendine başlamaz.
- [HAZIR] **6 Aralık 00:23** · "ne durumdayız" → durum verildi.
- [HAZIR] **6 Aralık ~00:30** · "diğer pencere ne alemde sen ne bitirdin ne kaldı bana özet vermeni istiyorum" → özet verildi.
- [HAZIR] **6 Aralık 00:34** · "docs/IS_SIRASI.md dosyasını oku, bundan sonra işlerini oradan al ve \"Döngü\" kurallarına uy. … Sıra boşalırsa dur ve \"SIRA BOŞ\" yaz." → bu bölüm ve Ajan görevleri yazıldı; Sıra 1'den devam.
- [ ] **6 Aralık ~00:50** · "başına denetmen koydum ben yatıyorum durmak yok yarın sabah kontrol edicem denetmen Ne derse yap ara ara kontrol et gerekirse böl görevlere işleri ama eksiksiz yap bilgilendir ki denetmen de yapılan işleri görsün ve yeni iş versin" → A gece boyunca Sıra'yı Döngü kurallarıyla sürdürür, bu dosyayı ara ara yeniden okur, her işten sonra notlara rapor yazar.
- [HAZIR v1.14.2-on, 4b, 6b; Sıra 8 birleşmesi ajanda] **6 Aralık ~10:00** · "docs/IS_SIRASI.md'yi oku: Gönderim'deki v1.14.2-on GÖNDER maddesini uygula, sonra 4b ve 6b'yi ajanlara ver, Sıra 8'i on/1.15.0'a birleştir; döngüye devam et. ediceksin ama önce clear atmam lazım sohbete" → sohbet temizlenmeden önce devir notu yazıldı: `docs/SEF_DEVIR.md`. Temizlikten sonra bu sırayla yapılır.

- [ ] **6 Aralık ~11:30** · "kanka bir yeni sürüm canlıya alsana ne var ne yok göreyim bir tüm gece çalıştın neler değiştir görmek istiyorum canlıda" → A sordu; kullanıcı seçti: "Hepsi, ön sürüm APK" (on/1.15.0 + on/1.16.0 birleşik, v1.16.0-on Pre-release; main ve canlı site değişmez). Sonra koordinatörün KALICI GÖNDER v1.14.2 maddesi için de kullanıcı "Evet, canlıya al" dedi → v1.14.2 yayınlandı (Gönderim). **v1.16.0-on, koordinatör onayından geçmemiş arayüz içerir; kullanıcının açık isteğiyle yalnız ön sürüm olarak çıkar.**
- [ ] **6 Aralık ~13:15** · "geliştirmeye devam ediyormuyuz" → durum verildi; iş sürüyor.
- [ ] **6 Aralık ~15:30** · "artık işleri bitir baba öyle haberdar et canlıya alınca iş kalmasın canlıya Alın" → **Kullanıcı kararı: 1.16.0 kalıcı sürüm olarak canlıya alınır** (main, Pages, Latest); "koordinatör onayı olmadan canlıya çıkmaz" kuralını bu sürüm için kullanıcı kendisi kaldırdı. Önce kalan A işleri: Sıra 17 (Z6-F2 klipleri) ve 20 (yapay örnek kilo ve boy) ajanlarda; birleşme testleri. Sonra v1.16.0-on (K9), CI ve imza; ardından kalıcı v1.16.0. A'da olmayanlar canlıdan sonraya kalır: 12 (koordinatör teftişi), 16 (`referans.py` bekliyor), 19 (`LISTE_Z5.md` bekliyor), G3–G5 (G penceresi).

- [ ] **6 Aralık ~22:10** · "g penceresi bitirmeden yayın yok sende koordinatör yazdıklarının hangilerini bitirdin hangileri kaldı bilgi ver kordinatörüne kalanlarıda bitir" → **1.16.0 yayını G bitene kadar bekler** (G'ye kullanıcı: 140 yemeğin hepsine fotoğraf, tarif anlatımları ve sayfa görünüşü, tek tip). A: durum notlara; kalan A işleri ajanlara (aşağıda).
- [ ] **6 Aralık ~22:15** · "adana var urfa yok yemek çeşitlerini düzgün yaz tavuk şiş dürüm porsiyon her seçenek aradımmı bulmalıyım" → yemek araması: kebap ve dürüm çeşitleri (Urfa, Adana, tavuk şiş, beyti, iskender…) her biçimde (porsiyon, dürüm, lavaş, pide/ekmek arası, şiş) kaynaklı değerlerle ve eş anlamlı aramalarla; arama testi. Z5'in kebap kısmı öne alındı.

- [ ] **6 Aralık ~23:00** · "sende durum nedir olmadı g penceresine destek ol bir elin nesi var iki sesin sesi var gibi daha iyi ekip çalışması gerçekleştirirsiniz" → G ile iş bölümü: G anlatımları bitirdi (238 düzeltme, c455b4c); sayısal tarif kararları (karar-00…03) A'ya geçti → ajan a0f55 `gorsel/anlatim`. Fotoğraflar ve sayfa görünüşü G'de.
- [ ] **6 Aralık ~23:10** · "sende kalan bıraktığı işi bitir direk bu zara mara kıyafet kısımları çok baştan salma olmuş o kısımlara el at hızlı menüne ekle bu kısım daha göze hitap etsin anlatımlar kullanımı güzelleştir elitleştir" → beden/kıyafet (markaya ve ürüne göre beden) ekranlarının görsel ve anlatım cilası, hızlı menüye giriş; ajan `beden/cila`. Hesap ve tablolar değişmez.
- [ ] **7 Aralık ~13:00** · "Evet, 1.16.1 hazırla" → on/1.16.1 4b4ac2e5 HAZIR. "zaranın web sitesine gir bedenini bul kısmı var onu incele … bize entegre et" → plan docs/tasarim/BEDEN_BUL.md, ajan `beden/bul`. "Evet, indir ve yap" (ANSUR II indirildi). **"elindeki iş bitince birlikte yayına göndertirsin"** → beden/bul bitince on/1.16.1'e birleşir, kapılar temizse 1.16.1 (beden/bul dahil) A tarafından gönderilir (-on → CI → imza → main → v1.16.1).
- [x] **7 Aralık ~13:30** · "masaüstümde açılmış olan klasörler … en temiz tek klasör olmalı, diğerleri kaldıralım" → uygulama-115/116/1161/4b/g2b/gorsel/kapi kaldırıldı (dallar duruyor). "Turları bitince kaldır" → **İ ve Ö turları bitince** `uygulama-ilerleme`, `uygulama-olcum`, `kapi-olcum`, `kapi-olcum-log` A tarafından kaldırılır (önce node_modules junction'ı rmdir, kaydedilmemiş iş kontrolü). Yeni işler ana `uygulama` klasöründe ya da .claude/worktrees altında açılır; masaüstüne yeni kopya açılmaz.
  - **7 Aralık ~14:00, kullanıcı "Evet, taşı":** `kapi-olcum` ve `kapi-olcum-log` silindi (geçici kopya ve eski kayıt). İ ve Ö klasörleri `git worktree move` ile proje içine taşındı: **İ → `uygulama/.claude/worktrees/ilerleme`** (dal ilerleme/premium, main'de olmayan 5 commit ve kaydedilmemiş onay görüntüleri korunuyor), **Ö → `uygulama/.claude/worktrees/olcum`** (olcum/premium). İ ve Ö pencereleri yeni turda bu yollarda çalışır. Masaüstünde yalnız `uygulama` kaldı.
- [ ] **7 Aralık ~14:10** · "standart kıyafet ölçüsü bu ama beden ölçümünüz bu … aynı veya üstünde ise devreye girmesin" → dal `beden/standart` (5039805f): yalnız ölçüyle beden standarttan küçükse hatırlatma. Kullanıcı görüntülere "güzel oldu" dedi; koordinatör teftişi bekliyor, 1.16.2'ye.
- [ ] **7 Aralık ~14:15** · "LC Waikiki vb. mağaza çeşitlerini artıralım" → ajan, dal `beden/markalar`: kadın tabloları (hiç yoktu), 13 yeni marka, eksik türler; yalnız resmî ya da işaretli kaynak.
- [ ] **7 Aralık ~14:30** · "beden asistanını eğitmek istiyorum, Claude sohbet ekranı gibi, hazır metinler, hazır cevaplar, senaryolar" → ajan, dal `beden/sohbet` (taban beden/standart): kural tabanlı sohbet (yapay zekâ ve ağ yok), docs/tasarim/BEDEN_SOHBET.md senaryo ağacı, onay görüntüleri docs/tasarim/onay/beden-sohbet/. ONAY BEKLİYOR olacak.

- [ ] **6 Aralık ~23:45** · "Son karar: 1.16.0'ı şimdi yayınla, G'yi bekleme. İ ve Ö pencerelerinin turlarını ve G partilerini bittikçe 1.16.x yamalarıyla çıkar." ve **7 Aralık ~00:40** · "gönderim niye durduyorsun gönder" → v1.16.0-on main 041492f'ten gönderildi. Bilinen açık 1.16.1'e kaldı: K8 yolculuk-15 Bugün 122/120 (temiz kopya). Temiz kopyadaki öbür kırmızılar yük kaynaklı: açılış süresi, sira4-tarayici P0-3, sira2 T5 60 sn ve .git'siz android testi.

- [ ] **6 Aralık 00:40** · "lütfen popüler tarifleri diyet için gerçek verileri büyük hassasiyet ile araştır bana öğretici bilgi dolu uygulama yap … yazdığın uygulama benim koçum olsun hayatım değişsin" → koordinatör araştırdı ve yazdı: `docs/besin/KOC_PAKETI.md`; Sıra 5 ve 7.
- [ ] **6 Aralık 00:41** · "1 haftalık besinim yanı sıra 1 aylık rutinimi içmem gereken suyu atmam gereken adımı spor gitmem gereken günü dinlenmem gereken herşeyi mükemmeliyetlikle hazırlat" → `KOC_PAKETI.md` §2; Sıra 6.

## Ajan görevleri
A'nın alt ajanlara verdiği her görev buraya yazılır. Bu akşam verilenler de dahil.
- Satır biçimi: `[ ] <ajan adı ya da worktree> · <dal> · <görev, A'nın ajana verdiği sözlerle kısaca> · <hangi sıra maddesine bağlı>`.
- Ajan bitirince maddenin başına `[HAZIR <commit>]` yazılır.
- Koordinatör bu bölümü en son teftiş eder ve `[KABUL]` ya da `[DÜZELT: …]` yazar.
- Sıra maddesine bağlı olmayan ajan görevi açılmaz. Gerekiyorsa önce "Kullanıcı görevleri" ya da "Sıra" bölümüne yazılır.

Bu akşam ve gün içinde (5 Aralık) açılanlar. Ajan adları sohbet içi kimliklerin kısaltması.
- [HAZIR 1e344d9] ajan abdd3 · `devam-f5` · "Z6-F5 beden takvimi: çapraz inceleme düzeltmeleri (tek kaynaklı kalan cm, ilk geçiş r.i−1, gizli takvim yazıları, sabit kilo, uzak tarih, testler)"; ikinci K3 sonrası takvimsiz tür yazısı, en geç geçen ölçü, eski tartı · ANA_PLAN 1.15.0 (Sıra öncesi; on/1.15.0'a birleşti)
- [HAZIR be7d760] ajan ab8ba · `devam-saglik` · "Y-05–Y-08 sağlık ve koç gösterimleri, K8 üç saat"; K3 sonrası Gün teması karşıtlığı, tansiyon görüntüleri, yuvarlama, ölçülü dil · ANA_PLAN 1.15.0 (on/1.15.0'a birleşti)
- [HAZIR 4947ed5] ajan a3447 · `devam-nelery` · "1.15.0 Neler yeni ve sorun bildirme, çapraz inceleme düzeltmeleri" · ANA_PLAN 1.15.0 §2.8 (on/1.15.0'a birleşti)
- [HAZIR 654d7ca] ajan ac777 · `worktree-agent-ac777d7d6dcafd686` · "Denetim 8 Paket 1: A1 kart kayması 0 px, A2 SVG taşmaları + `tools/hikaye-tasma.mjs`, B 18 anlamsız görsel, ek A4 kalori kartı"; K3 sonrası uydurma şeker haftası, 1. hafta "kaldı", modül zinciri, resim zıplaması · Denetim 8 Paket 1 (main'e birleşti)
- [HAZIR e5922d0] ajan a9d9f · `d8/paket1b` · "Denetim 8 Paket 1 A3–A8 (ham anahtar, öğrenme haftası tek kural, haftanın özeti, enerji dengesi ölçeği, kesik çipler, tire)"; K3 sonrası A5 sayımı grafikle aynı ölçüt · Denetim 8 Paket 1 (main'e birleşti)
- [HAZIR 64ba77c] ajan ab035 · `d8/paket2a` · "Denetim 8 Paket 2a: D1–D8 (Y4 koşulları), C21–C29 (Ölçüm)"; K3 sonrası D2 güvenlik (cinsiyet ve gün seçimsiz açılır), çift export · Denetim 8 Paket 2 (on/1.15.0'a birleşti)
- [HAZIR d5ffdca] ajan a62ec · `d8/paket2b` · "Denetim 8 Paket 2b: C1–C20 (Bugün, Öğünler)"; K3 sonrası 360 px dört haneli taşma, ortak simge kutusu · Denetim 8 Paket 2 (on/1.15.0'a birleşti)
- [HAZIR 9017e08] ajan a7c48 · `d8/paket2c` · "Denetim 8 Paket 2c: C30–C47 (İlerleme, Araçlar, alt sayfalar)"; K3 sonrası öğrenme çubuğu gerçek koşul, 24 saat girişi tuzağı · Denetim 8 Paket 2 (on/1.15.0'a birleşti)
- [HAZIR rapor] K3 inceleyiciler (kod değiştirmez, yalnız rapor): ad880 (F5 ikinci + sağlık ilk), a5c87 (Paket 1a), a307c (Paket 1b), ab40d (Paket 1 birleşik son; tek engel 55a5d55'te düzeltildi), a3606 (Paket 2a), a20e4 (Paket 2b), a3d60 (Paket 2c) · bağlı oldukları paket
- [HAZIR rapor] ajan a8475 · ayrıksız (`on/1.15.0` d5ffdca, detached) · "K3: Paket 2 birleşik son inceleme (D2 güvenlik, A4 1. hafta dili, kalıp tutarlılığı, öğrenme sayaçları, §E çekimi)" · Sıra 2 (ENGELLİ: E1, E2, E3 → Sıra 2'ye eklendi)
- [HAZIR ff3a574] ajan a62b6 · `is/c` · "Z6-F7 kalan altı kalıp (Skinny, Slim, Slim Tapered, Athletic, Relaxed, Baggy) önden + kart, Regular 3/4; koordinatörün dört düzeltmesi (bıyık, paça dudağı, kırılma, kart ölçü çizgileri)" · Sıra 5 (çalışıyor; son commit f41abf9)
- [HAZIR rapor] ajan a3c93 · ayrıksız (`on/1.15.0` d5ffdca, detached) · "Amaca hizmet denetimi: yeni başlayanın ilk 30 günü, kadın ve erkek, gerçek tarayıcıda; eksik listesi" · Kullanıcı görevi 5 Aralık 23:20 (Sıra 3). Sonuç notlarda.
- [HAZIR 7c7bd3e] ajan a23c3 · `sira2/115-duzeltme` (taban on/1.15.0 64964e9) · "T3 kuvvet hikâyesi programdan, T4 360 px profil kartı, T5=E3 Öğünler öğrenme hizası, E1 saat girişi üç rakam ve işaret, E2 öğrenme cümlesi gerçek koşul; önce/sonra görüntüleri docs/tasarim/onay/sira2/" · Sıra 2
- [ ] ajan acd17 · `sira0/hamilelik` (main) ve `sira0/hamilelik-115` (on/1.15.0) · "Hamilelik/emzirme: plan() açık vermez (hedef = harcama), hedef/aşma/kaldı/hız/yolculuk gösterilmez, kurulumda hız atlanır, plan ekranında hedef koymuyoruz cümlesi; hamile profili; testler 1/2/5. hafta; önce/sonra docs/tasarim/onay/sira0/" · Sıra 0
- [HAZIR cf76d1e] ajan aca46 · `sira3/yolculuk-p0` (taban on/1.15.0 97f9e4b) · "P0-2 görevler saate göre ve dürüst sayaç, P0-4 haftalık bütçe program haftası (öğrenme haftası sayılmaz), P0-5 erkenYanit eşiği beklenen kaybın %50'si; senaryo testleri; önce/sonra docs/tasarim/onay/sira3/" · Sıra 3
- [HAZIR 8cec856] ajan aa8a0 · `sira5/hafif-tarifler` (taban on/1.16.0 = on/1.15.0 97f9e4b) · "Koç paketi 1: 4 yeni malzeme (USDA), 19 tarif tarifler.js'e, kartta neden hafif + karşılaştırma (dürüst), ±2 kcal testi, haftalık menü yeni tarifler; §5 görsel kapsam dışı; önce/sonra docs/tasarim/onay/sira5/" · Sıra 5
- [HAZIR 0f96ca4] ajan aa23a · `sira4/bugun-duzeni` (taban on/1.15.0 faf9df8) · "P0-3: Bugünün görevi kartı göstergenin hemen altına, Adım/Su üstüne; tek satır ince tasarım (simge, görev, işaret); tamamlanınca 2 sn içinde küçülür; kıvrım ölçümü; önce/sonra docs/tasarim/onay/sira4/" · Sıra 4
- [HAZIR c93c739 / 2640723] ajan ab51e · `sira0b/hamilelik-ek` (main) ve `sira0b/hamilelik-ek-115` (on/1.15.0) · "H1 oruç kartı ve Ramazan kayıt modunda kapalı, H2 yağ oranı ve bel hedefleri gizli, H3 kuvvet programı öncesi doktor satırı, H4 KAYIT_DISI_KARTLAR ve hamile-yasak listesi; 1.15.0'da H5 sağlık sorusu önce, H6 Öğünler harcama çizgisi kalkar; önce/sonra docs/tasarim/onay/sira0b/" · Sıra 0b
- [HAZIR 690dd6e] ajan aff13 · `sira6/planim` (taban on/1.16.0 8cec856 + on/1.15.0 birleşimi) · "Koç paketi 2 Planım: planGunu() yaprak işlev (öğün, su, adım, hareket şablonu, ölçüm, uyku), güvenlik kuralları §2.3, 30 gün ekranı, Bugün'de plan satırı en son (Sıra 4'ten sonra), 30 gün birim testleri; önce/sonra docs/tasarim/onay/sira6/" · Sıra 6
- [HAZIR cbb26a0] ajan ac4ab · `sira7/dersler` (taban on/1.16.0 8cec856) · "Koç paketi 3: 15 ders js/dersler.js (sayılar foods.js'ten hesaplanır), §5.4'e göre hikâye kartı değil tarif ve alt sayfalarda kısa bilgi kutusu, tarif-ders eşlemesi, gununDersi() dışa aktarılır (plana bağlamayı şef Sıra 6 birleşince yapar); önce/sonra docs/tasarim/onay/sira7/" · Sıra 7
- [HAZIR 8841f01] ajan a264b · `sira9/yolculuk-p1` (taban on/1.15.0 82d7991) · "30 günlük denetim P1 (12 madde, her biri ayrı commit): önce adım hedefi tek kaynak ve ölçü günü tek işlev, sonra program bitişi kutlaması, hafta geçişleri, tartı sıçraması, plato, hedef görevi bandı, 1. hafta özeti, dönüş, harcama tutarlılığı, sağlık evet olanlar, günü tamamla, bildirimler; önce/sonra docs/tasarim/onay/sira9/" · Sıra 9
- [HAZIR 884b69c] ajan a25c9 · `sira18/urune-gore-beden` (taban on/1.16.0 690dd6e) · "Z6-F4: Bu ürüne bak (2 sayı, en/çevre, sonuç satırları, paçadan kalıp kartı), metin yapıştır, referans kıyafetlerim; ekran görüntüsü sekmesi (ML Kit, yerel eklenti) bu gece kapsam dışı; önce/sonra docs/tasarim/onay/sira18/" · Sıra 18 (Sonraki dalga; 9–17 başka ajanlarla aynı dosyalara dokunduğu ya da Blender yükü getirdiği için atlandı)
- [HAZIR f0fa62b] ajan aaf18 · `sira14/disarida-yemek` (taban on/1.16.0 0de9cf2) · "Y6: Bugün dışarıda yiyeceğim çipi (+ menüsü, Bugün öğleden önce), akşama %45–50 bütçe ve tek satır, protein ağırlıklı öneriler, 3 kartlık rehber (ders 8 verisi), ertesi gün telafi yok; öğrenme haftası ve kayıt modunda bütçe ayırma yok; önce/sonra docs/tasarim/onay/sira14/" · Sıra 14 (Sonraki dalga; 10, 13, 15, 16 Sıra 9 ile aynı dosyalara dokunduğu, 17 Blender yükü getirdiği için atlandı)
- [HAZIR 6d3e877] ajan a6b84 · `sira13/ilerleme-sekmeleri` (taban on/1.16.0 7eb7e6a) · "Z2: İlerleme yapışkan sekmeleri Özet/Kilo/Beslenme/Vücut, seçim hatırlanır, sekme başına ≤ 220 kelime; Y-01 hedefe yolculuk şeridi; §3.1a'dan sığanlar; kayıt modu kuralları; kart içerikleri değişmez (Sıra 9 ile çakışmasın); önce/sonra docs/tasarim/onay/sira13/" · Sıra 13
- [HAZIR 7ceaacf] ajan a5958 · `sira10/paket3-p2` (taban on/1.15.0 e90c985) · "Denetim 8 Paket 3: DENETIM_8 P2 maddeleri, iki teftiş notunun P2 listeleri, 30 günlük denetimin P2'leri ve son K3 önerileri; liste docs/tasarim/onay/sira10/LISTE.md (yapıldı, zaten kapalı, anlatım dalında); hedef 1.15.1; önce/sonra docs/tasarim/onay/sira10/" · Sıra 10
- [HAZIR ce11a10] ajan affd4 · `sira15/bakim-erken-uyari` (taban on/1.16.0 77b8468) · "Y7: bakımda trend hedef + 2 kg → mini toparlanma kartı; kabulde 14 gün −300 kcal (güvenlik tabanı korunur), sonra otomatik bakıma dönüş; redde 30 gün sessizlik; kayıt modunda yok; önce/sonra docs/tasarim/onay/sira15/" · Sıra 15

- [HAZIR a107ebc] ajan a086e · `sira6b/planim-ekleri` (taban on/1.16.0 77b8468) · "Sıra 6b: (a) tek kaynak adım hedefi, 60+ 8.000; (b) Bugünün planı simge + sayı, en çok 4 kelime, K8'e yolculuk-15; (c) 30 gün takviminde ay adı ve durum anahtarı; (d) plan bitince 30 gün tamam sayfası; önce/sonra docs/tasarim/onay/sira6b/" · Sıra 6b
- [HAZIR a718721, 25bd08c, a3f723e] ajan a057f · on/1.15.0 (`../uygulama-115`) · "Sıra 8: claude/anlatim-cilasi-e6d14b'yi on/1.15.0'a birleştir; anlatım tarafı korunur, güvenlik (KAYIT_DISI_KARTLAR, hamile-yasak) ve Sıra 1/2/9 mantığı ezilmez; küp şeker 2,8 g tek değer; bütün kapılar" · Sıra 8
- [ ] ajan ac603 · `sira20/yapay-ornek` (taban on/1.16.0) · "Sıra 20: demo ve profillerde başlangıç kilosu yapay 114 kg, boy yapay 181 cm; türeyen sayılar calc.js ile yeniden; §4 referans tablosu güncellenir; kalan rastlantılar raporda değersiz; gizlilik denetimi" · Sıra 20 (kullanıcı ~15:30 "işleri bitir … canlıya alın")
- [ ] ajan a1936 · `sira17/govde-klipleri` (taban on/1.16.0) · "Z6-F2 kalan 11 gövde ölçüsü klibi, pilot hatla, ≤ 400 KB, servis çalışanı önbelleği, yüklenmezse çizim yedek; üretilemeyenler raporda" · Sıra 17 (aynı kullanıcı görevi)
- [ ] ajan ac425 · on/1.16.0 (`../uygulama-116`) · "Birleşme sonrası 4 düşen birim testi: anlatım çeşitliliği (protein, makro, gorev-antrenman, neden-yagsiz aynı iskelet), ders 3 küp şeker 2,8 g ≈ 11 kcal, Sıra 9 P1-7 ve P1-9 testleri İlerleme sekmelerine göre" · v1.16.0-on ön sürümü (kullanıcı görevi ~11:30)
- [ ] ajan afe46 · `z5a/kebap-cesitleri` (taban on/1.16.0) · "Kebap ve dürüm çeşitleri (Urfa, Adana, tavuk/kuzu şiş, beyti, iskender, ciğer, köfte, döner…) porsiyon/dürüm/ekmek arası/şiş biçimleriyle, kaynaklı değerler; arama her sorguda doğru kaydı ilk 3'te bulur; test" · Kullanıcı görevi ~22:15
- [HAZIR 51badc0 (Z4a hariç: girdi yok), ONAY BEKLİYOR] ajan aca44 · `sira16/kalanlar` (taban on/1.16.0 6399e69) · "Z4a referans.py'den calc.js'e (vektör testi, K1); tarti-30 Bugün ≤ 120 ve K8 kapısına eklenir; Yaptım fotoğrafları (IndexedDB kiloa-yaptim) yedeğe ve sıfırlamaya dahil" · Sıra 16, Sıra 9 P1 (6b raporu), G'nin devri
- [ ] ajan a0f55 · `gorsel/anlatim` (taban gorsel/tarifler c455b4c) · "G'nin karar-00…03: fırın tavuk, karnıyarık, musakka, biber dolması, gavurdağı pismisG; işkembe/kelle paça buharlaşma; balık ekmek uskumru; künefe/kadayıf; kazandibi şeker — kaynaklı hesap, ±%10 testi" · Kullanıcı görevi ~23:00
- [HAZIR 1dacb4f, ONAY BEKLİYOR] ajan a10e9 · `beden/cila` (taban on/1.16.0 7521e78) · "Beden ve kıyafet ekranları görsel/anlatım cilası, hızlı menüye 'Bu ürüne bak'; hesap ve tablolar aynı" · Kullanıcı görevi ~23:10
- [HAZIR e81ad997, main b00872a9] ajan a96f0 · `beden/bul` (taban on/1.16.1) · "Mezurasız Bedenimi bul: ANSUR II regresyonu (js/bedenTahmin.js), 3 adımlı akış (kalıp, şekil, sonuç), tahmini ölçüyle marka kartları ve Bu ürüne bak; onay görüntüleri docs/tasarim/onay/beden-bul/" · Kullanıcı görevi 7 Aralık ("zaranın … bedenini bul kısmını incele, bize entegre et"); plan docs/tasarim/BEDEN_BUL.md

## Gece işleri (koordinatör, 6 Aralık 22:40; kullanıcı: "işleri bitirsin, bitmeyenleri bitirsin")
1.16.0 yayını önce gelir. Ondan sonra A şu sırayla çalışır, her biri ayrı ajanda olabilir. Her iş bitince HAZIR yazılır ve sıradaki işe geçilir. Koordinatör teftişini sonradan yapar; kullanıcı onayını vermiş olduğu için bitenler 1.16.x yamalarıyla canlıya çıkar.
- **A1. Geçmiş temizliği (kullanıcı onayı: 22:35 "olur").** `docs/PROJE_OZETI.md`'deki gerçek ölçü satırları git geçmişinden silinir.
  - Yöntem 5 Aralık temizliğiyle aynı: önce repo dışına yedek bundle; `git filter-repo --replace-text` ile yalnız o satırların değerleri; gizlilik betiği ve ad taraması bütün geçmişte (`--all` okuma) TEMİZ olmalı.
  - Sonra yalnız main ve bilinen sürüm etiketleri zorla gönderilir; `yerel-gecmis` yine gönderilmez. Pages ve Releases çalışıyor mu bakılır.
  - Notlara: eski ve yeni main SHA'sı, temizlenen dosya ve satır sayısı (değerlerin kendisi YAZILMAZ). Kullanıcıya GitHub Support "Removing sensitive data" talebi için hazır metin bırakılır: depo adı, eski SHA'lar, dosya yolu.
- **A2. Sıra 19, LISTE_Z5 (150 yeni yemek).** Listeyi A hazırlar, koordinatör örneklem teftişi yapar.
  - Kural: foods.js'de olmayan, Türkiye'de sık yenen 150 yemek ya da besin: ev yemekleri, sokak yemekleri, kahvaltılıklar, içecekler, paketli temel ürünler.
  - Değerler yalnız TürKomp (kayıt kodu) ya da USDA FDC'den (FDC numarası) alınır. Karışık yemeklerde tarif hesabı `tarifHesapla` ile yapılır, malzemeler foods.js ya da yeni listeden gelir.
  - Her satırda kaynak kimliği ve 100 g değerleri (kcal, P, Y, K, lif, sodyum); bilinmeyen alan 0 değil "?" yazılır ve uygulamada gösterilmez. Porsiyon ve ev ölçüsü de verilir.
  - Liste `docs/besin/LISTE_Z5.md`'ye yazılır, sonra Sıra 19 uygulanır.
  - Koordinatör rastgele 15 satırı kaynağından doğrular; ±%5 dışı varsa DÜZELT.
- **A3. Sıra 16, Z4a referansı.** `tools/referans.py` A tarafından yazılır: adım eğilimine göre harcama (adım başına kcal = kilo ve adım uzunluğuyla; kaynaklar dosya başında, ACSM yürüme denklemi ya da eşdeğeri). Sonra Sıra 16 uygulanır. Koordinatör formülü ve 3 örnek hesabı doğrular.
- **A4. Küçük düzeltmeler (1.16.1):**
  - (a) Açık temada 360 px'te tarif kartında "1 porsiyon" iki satıra kırılıyor.
  - (b) Gün teması 360×640'ta yeni profilde görev kartının altı menü altında kalıyor.
  - (c) BILIM_PLANI'ndaki haftalık yeniden hesap simülasyonu (eski "242 gün") calc.js ile yeniden üretilsin. Yöntem dosyaya yazılsın: NICE 500–600 kcal açık, haftalık yeniden hesap, yapay 114 kg profil. Sonuç ve betik `tools/`'a.
  - (d) Teftişte P2 diye yazılmış ve açık kalan ne varsa: İŞ SIRASI'nda "P2" diye ara.
- **A5. G penceresinin bitirdiği partileri birleştirme.** Her "G PARTİ n" bitince on/1.16.x'e birleştirilir; kapılar temiz kopyada koşulur.
- **A YANITI (6 Aralık 22:55):** Kullanıcı sohbette: "Önce 1.16.0'ı yayınla, sonra Gece işleri A1–A6'yı sırayla yap; her 2–3 iş bitince 1.16.x yaması olarak canlıya çıkar. Sıra bitene kadar durma." A3 ile A2'nin kebap kısmı 22:20'de ajanlara verilmişti (Ajan görevleri: aca44 `sira16/kalanlar`, afe46 `z5a/kebap-cesitleri`). aca44 `docs/bilim/referans.py`'de Z4a hesabı yoksa durur; o zaman A3'teki `tools/referans.py` ayrıca yazılır. Temiz kopyadaki hikâye takılması bulundu ve düzeltildi: on/1.16.0 7521e78, decode beklemesi en çok 3 sn; sebep Sıra 17'nin gizli lazy yedek resmi.
- **A6.** Bunlar bitince ya da her 2–3 iş bittiğinde 1.16.x yaması yayınlanır: K9 sırası, -on etiketi, CI, imza, sonra kalıcı. Kullanıcı kararı bu yamaları da kapsar.

**G penceresine (kullanıcı: "G yarım bıraktı, tamamlasın"):**
- **G3:** 19 hafif tariften kalan 13'ünün fotoğrafı.
- **G4:** fotoğrafsız 92 yemek.
- **G5:** kalan 79 malzeme fotoğrafı.
- Kurallar aynı: Unsplash, Pexels ya da CC0; tam üstten, tabakta, tek tip set; gerçek yemekle eşleşmeli.
- Eşleşen fotoğraf yoksa tasarlanmış tabak çizimi kullanılır ve EKSIK.md'ye yazılır. Hedef: uygulamada fotoğrafsız ve yer tutucusuz tek yemek kalmasın.
- 30'arlı partiler; her parti bitince A birleştirir.

## İ penceresi: İlerleme ekranı, baştan sona premium elden geçirme (kullanıcı, 6 Aralık 23:35)
Kullanıcının isteği: "İlerleme ekranının var olan kısımlarını A'dan Z'ye elden geçirsin; son hâli incelesin; daha akıcı, daha güzel, son kullanıcıya dost, daha premium. Her şey en iyisi olana kadar iş yapacak."

**Kapsam:** Yalnız İlerleme sekmesi ve ondan açılan alt sayfalar: dört sekme (Özet, Kilo, Beslenme, Vücut), grafikler, kartlar, boş ve az veri durumları, kilo girişi ve tartı ayrıntısı, haftalık rapor girişi. Başka sekmeye dokunulmaz. Ortak bileşen (ui.js, charts.js, app.css) değişecekse yalnız İlerleme'ye özgü sınıfla ya da geriye uyumlu biçimde.

**Dal:** `ilerleme/premium`, taban on/1.16.0'ın o anki ucu. Her tur sonunda on/1.16.0'ı içeri al (merge). Çakışmada A'nın işi korunur, İ kendi tarafını uyarlar.

**Çalışma döngüsü:** Bitene kadar durmadan tekrarlanır.
1. **İncele:** 360/390/412 px, iki tema, profiller yeni / demo / tarti-7 / tarti-30 / hamile / beden-yapay. Her ekranın tam sayfa görüntüsünü al (`tools/` içinde `ilerleme-cekim.mjs` yaz). Görüntülere kendin bak. `docs/tasarim/ilerleme/BULGULAR.md`'ye ekran ekran yaz: ne rahatsız ediyor, neden, öneri. Ölçütler aşağıda.
2. **Öneri seti:** En çok etki edecek 5–8 değişiklik, önce/sonra taslağıyla. Kullanıcıya sormadan uygula; kullanıcı "en iyisi olana kadar" yetki verdi.
3. **Uygula,** sonra kapıları temiz `git archive` kopyasında koş: birim, duman, hikaye-tasma, tasma-denetimi, K8 kelime bütçesi, gizlilik, hamile-tarama. Önce/sonra görüntüleri `docs/tasarim/onay/ilerleme/turN/`'e koy.
4. **Tur raporu:** Notlara "İ TUR n — HAZIR" başlığıyla 5–10 satır ve görüntü yolları. Sonra 1. adıma dön. Bir turda kayda değer bulgu kalmayınca "İ — SON TUR, ONAY BEKLİYOR" yaz.

**Premium ölçütleri (koordinatörün beklentisi):**
- **İlk bakışta tek mesaj:** Özet'in ilk ekranı "nerede duruyorum, doğru yolda mıyım" sorusunu 3 saniyede yanıtlasın. Büyük tek sayı (trend kilo ya da bu haftaki değişim), altında tek cümle ve tek grafik. Kart yığını değil, hiyerarşi.
- **Grafikler:**
  - Gerçek ölçekte çizilsin; eksen ve etiket çakışmasın. 360 px'te kısaltılmış etiketler.
  - Trend çizgisi ham tartılardan ayırt edilsin; dokunulunca değer gösterilsin.
  - Boş, 1, 3 ve 7 noktada da güzel görünsün.
  - Renkler temadan gelsin, iki temada kontrast AA.
- **Boş ve az veri:** Yeni kullanıcı utanç verici bir boş ekran görmesin. Ne zaman ne görüneceği ve ilk adım gösterilsin. Örnek veri gösterilecekse "örnek" etiketiyle.
- **Dil:** Kısa, insanca, suçlamasız. "Kilo almışsın" değil, eğilim ve bağlam. Sayılar birimli, Türkçe biçimli (1.980 kcal, 0,4 kg). Her sayı bir kez gösterilsin; aynı bilgi iki kartta tekrarlanmasın.
- **Akıcılık:**
  - Sekmeler arasında kayma ya da zıplama olmasın, yüklenirken iskelet gösterilsin.
  - Geçişler 150–250 ms; `prefers-reduced-motion`'da kapalı.
  - 60 fps kaydırma; yapışkan segment titremesin.
- **Dokunma:** 44 px hedefler, tek elle erişim, alt menüyle çakışma yok (güvenli alan).
- **Tutarlılık:** Aralıklar 4/8 ızgarasında. Kart köşe, gölge ve başlık stili diğer sekmelerle aynı aile. Simgeler ortak setten; emoji yok.
- **Güvenlik:** Hamile ve emziren kullanıcıda (kayıt modunda) kilo hedefi, hız, "kaldı" ya da açık yok (`hamile-yasak`). Gerçek kişisel ölçüler hiçbir dosyaya yazılmaz; yalnız yapay profiller.
- **Performans:** İlk çizim ≤ 300 ms (orta seviye telefon benzetimi, 4× CPU yavaşlatma), sekme geçişi ≤ 100 ms.

**Kurallar:**
- Push, etiket ve APK yok.
- A'nın sırasına dokunulmaz; G'nin işine dokunulmaz.
- Biten turlar A tarafından on/1.16.x'e birleştirilir ve 1.16.x yamasıyla canlıya çıkar.
- Koordinatör her "İ TUR n — HAZIR" notunu teftiş eder; [DÜZELT] gelirse sonraki tur ondan başlar.

## Ö penceresi: Ölçüm sekmesi, baştan sona elden geçirme (kullanıcı, 6 Aralık 23:42)
Kullanıcının isteği: "Ölçüm kısmını baştan sona değerlendirip daha iyi hâle getirsin. Çok yazı var, özensiz. Sayfa sayfa gideceğim." İ penceresiyle aynı döngü ve aynı premium ölçütleri geçerli (yukarıda), şu farklarla:

**Kapsam:** Ölçüm sekmesi ve ondan açılan her şey: manken ve ölçü etiketleri, zaman kaydırıcısı, Ölçülerim, ölçü günü ve ölçüm modu, Vücut kompozisyonu, Bedenim ve Beden asistanı, Sağlık kartları, Kan tahlili, Form testi, Ev kuvvet programı girişi. Dosyalar: `views/vucut.js`, `manken.js`, `olcumModu.js`, `olcumIcerik.js`, `bedenEkran.js`, `bedenUrunEkran.js`, `saglikEkran.js`, ilgili CSS. İlerleme sekmesine (İ penceresi) ve Bugün'e dokunulmaz.

**Dal:** `olcum/premium`, taban on/1.16.0. Her tur sonunda on/1.16.0 içeri alınır.

**Koordinatörün başlangıç bulguları** (on/1.15.0 f51c256, 360 px; yeni, demo ve tarti-7 profilleri, iki tema). İlk tur bunlardan başlar; ilk incelemede bunları doğrula ve yenilerini ekle:
1. **Bilgi mimarisi:** Sayfa 2.400 px'i aşıyor. Ölçüm sekmesinde vücut ölçüleri, risk oranları, mağaza bedenleri, uyku ve horlama sorusu, nabız, tansiyon, uyku, adım, kan tahlili, form testi ve kuvvet programı bir arada. Öneri: sekmenin üstünde tek segment, **Ölçüler · Beden · Sağlık**. Kuvvet programı ve form testi Sağlık'a (ya da Hareket'e) gider. İlk ekranda yalnız ölçüler kalır.
2. **Üst üste iki segment** ("Temel 4 / Tümü" ve "Bugün / İlk ölçüm") kafa karıştırıyor. Tek denetime insin: ör. karşılaştırma bir anahtar ("İlk ölçümle karşılaştır"), ölçü sayısı etiket listesinden.
3. **Manken etiketleri:** Yeşil fark çipleri ("Boyun −0,8 cm", "Omuz −1 cm", "Göğüs…") gövdenin üstüne biniyor; beyaz kutularla yeşil çipler iki ayrı stil. Etiketler gövdenin dışında, iki sütunda ve kılavuz çizgili dursun; değer ile fark aynı etikette olsun ("Bel 118,5 · −6,5"). 360 px'te çakışma sıfır olmalı (test).
4. **Zaman kaydırıcısı** ("120 kg · 23 Eki … 95 kg hedef") ilerleme çubuğu gibi okunuyor, kaydırılabildiği anlaşılmıyor. Ya açıkça bir zaman çizelgesine dönüşsün (tarih noktaları, tutamaç, seçili tarih büyük), ya da kaldırılsın ve karşılaştırma anahtarı yetsin. "Çevirmek için sürükle" ipucu ilk kullanımdan sonra kaybolsun.
5. **"Ölçü günü başlat"** ana eylem ama 360×640'ta alt menünün altında kalıyor; "Ölçülerim" ise kapalı akordeon. Ana eylem ilk ekranda görünür ve belirgin olsun. Sıradaki ölçü günü tek satırda yazsın.
6. **Vücut kompozisyonu:** İnce ve büyük "%33,8" diğer sayılarla aynı ailede değil. Dört risk satırı (yağ oranı, bel/boy, bel/kalça, bel hedefi) "bel"i üç kez tekrarlıyor. Tek kart olsun: bir ana gösterge (bel/boy, en güvenilir olan), diğerleri "Ayrıntı"da. Renk ve rozet dili tek tip, "Yüksek risk" yerine yumuşak ve yol gösteren dil.
7. **Boş durum gürültüsü:** Yeni kullanıcıda dört büyük "Ekle" kutusu (nabız, tansiyon, uyku, adım) var. Tek satırlık "Sağlık verilerini bağla ya da ekle" girişine insin.
8. **Metin yükü:** Alt yazılar azaltılsın ("Sabah, kalkmadan", "Haftada bir, sabah", "Bir kez soruyoruz; bu bir tanı değil." vb.); ayrıntılar "?" bilgi baloncuğuna. Ölçüm sekmesine K8 kelime bütçesi uygulanır: ilk ekran ≤ 60 kelime, sekmenin tamamı ≤ 180.
9. **Bedenim:** Marka listesi ve iki düğme ("Mağazadayım", "Beden asistanı") her profilde tekrar ediyor. Tek "Bedenim" kartı, içinde en çok kullanılan 3 marka ve bir "Tümü" bağlantısı olsun.
10. **Kayıt modu (hamile):** Bel ve yağ hedefleri gizli kalmalı (Sıra 0b). Yeni düzende de korunsun; hamile-tarama yeşil.

**Çıktı:** Her turda `docs/tasarim/olcum/BULGULAR.md` ve önce/sonra görüntüleri `docs/tasarim/onay/olcum/turN/`, notlara "Ö TUR n — HAZIR". Kayda değer bulgu kalmayınca "Ö — SON TUR, ONAY BEKLİYOR". Push, etiket ve APK yok; A birleştirir ve 1.16.x yamasıyla canlıya çıkarır. Koordinatör her turu teftiş eder.

**Sayfa sayfa plan (kullanıcı):** Ölçüm'den sonra sırayla Bugün, Öğünler ve Daha gelir. Her biri ayrı pencerede ya da aynı Ö penceresinde, bir önceki "SON TUR" kabul edildikten sonra açılır. Koordinatör her sayfa için başlangıç bulgularını bu bölüme yazar.

## Gönderim
(Koordinatör onay verince buraya "GÖNDER: …" yazar.)
- **YAYINLANDI: v1.16.0 (7 Aralık ~09:20, A; kullanıcı sohbette: "en yeni halini gönder", "4 eksik fotoğraf … yayına dahil et").** main 022fad2e (on/1.16.0 + G 391/391). Site https://metehanakhan.github.io/denge/ 1.16.0 sunuyor; APK https://github.com/metehanakhan/denge/releases/tag/v1.16.0 (Latest), imza f34f0320595120f8…, aynı. Koşular: -on 47761667627, APK 47762645343, Pages 47762641696, hepsi yeşil. Ayrıntı KOORDINATOR_NOTLARI "A — YAYINLANDI: v1.16.0".
- **KOORDİNATÖR, 1.16.0 kalıcı yayını (17:15).** Kullanıcının 15:30 kararı geçerli: 1.16.0 kalıcı olarak canlıya alınır; koordinatör onayı beklenmez. Koordinatörün temiz kopyadaki teftişinde (on/1.15.0 f51c256, `git archive`; birim 641/642, düşen yalnız .git'siz android testi; hamile taraması temiz; 5 sekme yeni/demo/tarti-7 iki temada sorunsuz) yayından önce kapatılması gereken **iki hata** çıktı. Bunlar düzelmeden yayın yapılmaz:
  1. **8b. Üç hikâye kartı taşıyor, duman 27/28.** `hikaye-tasma --a1` 36 hata veriyor; aynı 3 kart her genişlik, tema ve profilde:
     - `gorev-tamam #1`: "Kahvaltı" ile "yazıldı" çakışıyor;
     - `rehber-kamera #1`: barkod rakamları "8 690000 123" etiketten taşıyor;
     - `neden-yagsiz #3`: "100" şeklinden taşıyor.

     Düzelt, sonra kapıları **temiz `git archive` kopyasında** koş: çalışma klasörünün kendisinde değil, `node_modules` bağlantısıyla. A'nın klasöründe geçip temiz kopyada düşmesi, kapının yanlış ağaçta koşulduğunu gösteriyor.
  2. **G2b-c. Ev ölçüsü yuvarlaması** (yemek ayrıntı sayfası, G2 pilotu; on/1.15.0 ve on/1.16.0'da). 1 porsiyonda ev ölçüsü %40–70 fazla çıkıyor; kullanıcı fazla koyar. Kural ve test G2b'de. G penceresi yapmadıysa yayın için A yapar. Ayrıca **G2b-a/b**: baklava ve taze fasulye fotoğrafı yemekle eşleşmiyor. Doğrusu bulunmadıysa yayında o ikisinin fotoğrafı yerine yer tutucu gösterilir.
  - Yayından sonra notlara: koşu numaraları, imza SHA-256'sı, Pages'te SURUM 1.16.0. Koordinatör canlıyı ayrıca doğrular.
- **KALICI GÖNDER: v1.14.2 (11:25, koordinatör; kullanıcı "artık canlıda bir şeyler görmek istiyorum").** Önce yapılır, başka iş araya girmez.
  - **Gerekçe:** Canlıdaki 1.14.0'da hamilelik ve emzirme güvenliği yok; o sürüm böyle bir kullanıcıya kalori açığı veriyor. 1.14.2'de güvenlik (Sıra 0 ve 0b), Denetim 8 Paket 1 ve Sıra 1 var, hepsi koordinatör KABUL'lü. 30 günlük yolculuk P0-2…5 1.14.0'da da açık, 1.14.2 bunları kötüleştirmiyor; 1.15.0'da gelir. Yani 1.14.2 canlıdakinden her yönden daha iyi ve daha güvenli. "Kalıcı sürüm yetkisi"nin 2. koşulu yalnız 1.15.0 için aranır.
  - **Adımlar, sırayla:**
    1. Gizlilik ve ad taraması main ucunda (SEF_DEVIR komutları) → TEMİZ ve 0 satır. `git diff 0854d25 main -- js sw.js css index.html` boş.
    2. `git push origin refs/tags/v1.14.2-on` (main ucuna, Pre-release). Android CI yeşil olmalı ve APK imza SHA-256'sı eskisiyle aynı olmalı.
    3. CI yeşilse: `git push origin main` (Pages yayınlanır), sonra `git tag -a v1.14.2` ve `git push origin refs/tags/v1.14.2` (Latest).
    4. Pages adresini açıp sürümün 1.14.2 olduğunu doğrula, Latest sürüm sayfasında APK'yı kontrol et. Sonucu notlara "YAYINLANDI: v1.14.2" diye yaz: koşu numaraları ve imza.
  - `--all`, `--tags` ve `--mirror` yok, `yerel-gecmis` asla gönderilmez. CI kırmızıysa 3. adıma geçilmez; notlara yaz ve dur.
  - **YAYINLANDI: v1.14.2 (6 Aralık 13:20, A; kullanıcı sohbette onayladı: "Evet, canlıya al").** Adım 1: ad taraması 0 satır, gizlilik TEMİZ, `git diff 0854d25 main -- js sw.js css index.html` boş. Adım 2: `refs/tags/v1.14.2-on` → Android koşusu 47627398894 yeşil (3 dk 32 sn), Pre-release, Latest değil; `kiloa-1.14.2-on.apk` imza SHA-256 f34f0320595120f8… (eskisiyle aynı). Adım 3: `git push origin refs/heads/main:refs/heads/main` (80eac14..dcf113a, ileri sarma), `refs/tags/v1.14.2` → Android koşusu 47637660635 yeşil, Pages koşusu 47637660623 yeşil. Adım 4: https://metehanakhan.github.io/denge/js/surum.js ve sw.js 1.14.2 sunuyor; sürüm sayfası v1.14.2 Latest, `kiloa-1.14.2.apk` (38.400.642 bayt) imza f34f0320595120f8…, aynı.
- **GÖNDER (08:50, koordinatör): yalnız `refs/tags/v1.14.2-on`, Pre-release.**
  - Etiket main'deki 0854d25'e ya da ondan sonraki, js/ ve sw.js farkı olmayan bir main ucuna konur. SURUM 1.14.2, package.json 1.14.2.
  - `--all`, `--tags` ve main push yok. `yerel-gecmis` gönderilmez. Etiketi göndermeden önce gizlilik ve ad taraması bir kez daha koşulur.
  - CI bitince notlara: Actions koşusu, APK imza SHA-256'sının eskisiyle aynı olduğu, sürüm sayfasının "Pre-release" olduğu ve "Latest" olmadığı yazılır.

- **1.15.0 KALICI için kalanlar (09:55, koordinatör):** (1) v1.14.2-on gönderilip CI ve imza doğrulaması notlara yazılsın; (2) Sıra 4b KABUL; (3) Sıra 8 anlatım cilası on/1.15.0'a birleşip KABUL, ya da 1.15.1'e ertelenmesi koordinatör kararıyla; (4) koordinatörün on/1.15.0 ucunda tam bağımsız teftişi (bütün sekmeler, 5 profil, 3 genişlik, iki tema, 30 günlük yolculuk); (5) on/1.15.0'dan v1.15.0-on ön sürümü ve CI. Bunlar tamamlanmadan "KALICI GÖNDER" yazılmaz.

### Kalıcı sürüm yetkisi (kullanıcı kararı, 6 Aralık 00:39)
Kullanıcı: "bu uygulamaya uyarsan sorunsuz çalışıyor, kilo verirsin dediğin anda canlıya alabilirsin."
- Kalıcı sürüm artık telefonda "tamam" beklemez. Koordinatör buraya **"KALICI GÖNDER: vX.Y.Z"** yazınca A şunları yapar: main push, kalıcı etiket, Latest, Pages. Ayrıca APK imzasını doğrular ve sürüm sayfasını kontrol eder.
- Koordinatör bu satırı yalnız şu koşulların hepsi sağlanınca yazar:
  1. Sıra 0 (güvenlik: hamilelik ve emzirme) KABUL.
  2. Bütün P0'lar KABUL: Denetim 8 ve 30 günlük yolculuk (P0-1…P0-5).
  3. Kapılar temiz: birim, duman, `hikaye-tasma`, taşma, K8, gizlilik, ad taraması.
  4. Koordinatörün bağımsız teftişi:
     - 360/390/412 px, iki tema; yeni, demo, hamile ve beden-yapay profilleri.
     - 30 günlük yolculuk (kadın ve erkek, sahte tarih) yeniden koşulur; P0 çıkmaz.
     - Kurulumdan 2. haftaya kadar hesaplar elle doğrulanır: hedef, açık, protein, öğrenme haftası.
  5. Aynı içerik önce ön sürüm (`-on`) olarak yayınlanır. CI'da APK derlenir, imza önceki sürümlerle aynıdır, yerli Java (`sesPaketi`) derlemesi başarılıdır.
- İlk kalıcı aday: **1.15.0** (Sıra 0–4 bitince). 1.14.2 ön sürüm olarak kalır.
- Gerçek telefonda kurulum ve dokunma koordinatörce denenemez. Bu yüzden kalıcı sürümden sonra kullanıcıya TELEFON_TESTI listesi kısa hâliyle iletilir; sorun çıkarsa hemen düzeltme sürümü yapılır.
