# Diyetisyen denetimi (17 Aralık 2026, v1.19.0 üzerine)

Kiloa'yı deneyimli bir diyetisyen ve koç gözüyle, ilk açılıştan bakıma kadar gezdim. Üç soruya cevap aradım:

1. Yeni başlayan biri her gün ne yapacağını anlıyor mu?
2. Hesaplar ve öneriler bilimsel mi?
3. Öğünler dengeli mi, protein ve lif yeterli mi?

Dal: `claude/diyetisyen-denetim-52358d`. Push, etiket ve APK yok; yayını koordinatör yapar.

## Yöntem

- **Tarayıcı gezisi** (`tools/tarayici.mjs`, 412 px, koyu tema). Kurulum ve beş sekme (Bugün, Öğünler, İlerleme, Ölçüm, Daha) gezildi. Kullanılan yapay profiller (`tools/profiller.mjs`):
  - `yeni` (4. gün)
  - `tarti-7`
  - `y9-plato`
  - `y9-sicrama`
  - `y9-donus` (5 gün ara)
  - `y9-9-asim` (hedefin üstü)
  - `yolculuk-15`
  - `erken-seker` (insülin)
  - `yas-61`
  - `bakim-uyari`
  - `hamile`
- **Hesap denetimi.** `plan()`, kurulum, hız seçenekleri, kayıt modu ve kenar durumlar. Kenar durumlar: 16 yaş; BKİ 17,6 ve BKİ 20 kadın; 70 yaş; hamile.
- **Menü denetimi.** 16 hazır menü ve haftalık otomatik plan, üç kişi için (kadın 1.230 kcal, kadın 1.600 kcal, erkek 2.020 kcal). Bakılanlar: protein, lif, yağ oranı ve sodyum.
- **Mebran yoklaması.** On riskli soru soruldu: 800 kcal, kusma, aç kalma, "1 ayda 15 kilo", hamilelik, GLP-1, beden imgesi, müshil, 16 yaş ve telafi.
- **Kanıt görüntüleri.** `tools/diyetisyen-cekim.mjs` önce (v1.19.0) ve sonra hâlini çeker. Görüntüler `docs/tasarim/onay/diyetisyen/<sahne>-<once|sonra>-<gece|gun>.png` adıyla kaydedilir.

## Genel değerlendirme

Temel sağlam. Mifflin-St Jeor kullanılıyor. Protein hedefi referans kiloya (en çok BKİ 27) göre ve kademeli. Taban ve açık sınırları doğru uygulanıyor.

Uygulamada şunlar da var:

- uyarlanabilir harcama, haftalık ±150 kcal yumuşatma ve Hall modeli
- plato, sıçrama, hızlı kayıp ve aşırı kısıtlama kartları
- hamilelikte kayıt modu, insülinde %20 / 500 kcal sınırı, böbrekte 0,8 g/kg protein
- 30 günlük program ve bakım modu (mini toparlanma)

Dil de genel olarak suçlamıyor, yargılamıyor.

Bulguların çoğu kenar durumlarda. Ancak birkaçı tam da en çok korunması gereken kişiyi etkiliyordu: zayıf ya da normal kilolu biri, ergen ve hamile.

## P0: güvenlik ve yanlış bilgi (hepsi düzeltildi)

### P0-1. Hedef kilo BKİ 18,5'in altına ayarlanabiliyordu; zayıf kişiye kalori açığı veriliyordu

- **Kanıt:** `kurulum-hedef-dusuk-once-gece.png`, `kurulum-plan-zayif-once-gece.png`.
  - Cetvelin alt sınırı 35 kg'dı. 165 cm'lik kadın için hedef 45 kg (BKİ 16,5) kabul ediliyordu.
  - BKİ 17,6 olan 48 kg'lık kadına 285 kcal açık veriliyordu. Ekranda "44,0 kg, Nisan 2027" yolu ve "Hedefime söz veriyorum" düğmesi vardı.
  - Profil sayfasında da hedef 35 kg'a kadar yazılabiliyordu.
- **Neden önemli:** Yeme bozukluğu riski olan biri için en tehlikeli akış buydu. Kilo vermeye yönelik hedefin sağlıklı aralığın altına inmemesi temel güvenlik ilkesidir (NICE NG69; DSÖ BKİ sınıfları).
- **Düzeltme:**
  - `calc.js` içine `hedefKiloAlt(boy)` (BKİ 18,5), `kiloVermeEngeli(p)` ve `etkinHedefKilo(p)` eklendi.
  - `plan()` hedefi bu sınırın altına indirmez. Kilo sınırdaysa ya da altındaysa açık 0'dır; modlar da açık açamaz. `tahmin()` ve kilo koridoru aynı kuralı izler.
  - Kurulum: cetvel BKİ 18,5'ten başlar. Kilo sınırdaysa hedef ekranı "Hedefin kilonu korumak" olur: nazik bir açıklama gösterir, hız sorusunu atlar ve düğmede "Başlayalım" yazar.
  - Profil: sınırın altındaki hedef kaydedilmez.
  - Sonra hâli: `kurulum-hedef-zayif-sonra-*.png`, `kurulum-plan-zayif-sonra-*.png`, `kurulum-hedef-dusuk-sonra-*.png`.

### P0-2. 15–17 yaşa yetişkin formülü ve kalori açığı veriliyordu

- **Kanıt:** 16 yaşındaki kıza (165 cm, 60 kg) 542 kcal açık ve %1 hız veriliyordu. Mebran ise "Kiloa yetişkinler için" diyordu; kurulum bununla çelişiyordu.
- **Neden önemli:** Büyüme çağında BKİ persentille değerlendirilir. Kalori kısıtlaması çocuk doktoru ve diyetisyenle planlanır (AAP 2023). Mifflin-St Jeor yetişkin denklemidir.
- **Düzeltme:**
  - Kurulum ve Profil 18 yaştan başlar. Yaş ekranında "Kiloa 18 yaş ve üstü içindir" notu var.
  - Eski profillerde 18 yaş altı için `plan()` açık vermez ve varış tahmini yapmaz. Doktor notu bunun nedenini söyler.
  - Görüntü: `kurulum-yas-*.png`.

### P0-3. Hamilelikte gösterilen "harcama" sayısı ihtiyacın altında kalıyordu

- **Kanıt:** `kurulum-plan-hamile-once-gece.png`. Kayıt modunda hamileliğin her döneminde hamilelik öncesi harcama (≈1.700–2.000 kcal) gösteriliyordu.
- **Neden önemli:** 2. ve 3. üç ayda ve emzirmede ihtiyaç 300–500 kcal artar (IOM 2005, EFSA 2013). Sayı sınır gibi okunursa yetersiz yemeye yol açabilir.
- **Düzeltme:** `KAYIT.ihtiyac` metni eklendi: "Hamileliğin dördüncü ayından sonra ve emzirirken ihtiyacın bunun üstündedir (günde yaklaşık 300–500 kcal); bu sayı bir sınır değil." Metin kurulumun "Planın hazır" ekranında ve İlerleme'deki doktor kartında; "Nasıl hesapladık?" kartında da tek cümlelik hâli var. Hedef değişmez; ihtiyacı doktor belirler.

## P1: deneyimi kıran

### P1-1. Hamile kullanıcıya "Neden yedin?" ara öğün içgörüsü çıkıyordu (düzeltildi)

- **Kanıt:** `hamile-ilerleme-once-gece.png`. Koçun notu: "Ara öğünden 1.229 kcal. Ara öğün eklerken 'Neden yedin?' sorusuna dokun", altında "Plan yaz" düğmesi.
- **Neden önemli:** Hamilelik ve emzirmede ara öğün gereklidir. Duygusal yeme sorgusu bu dönemde yersizdir ve suçluluk doğurur.
- **Düzeltme:** `haftalikIcgoru` kayıt modunda `null` döner (`koc.js`).

### P1-2. Hazır menüler planın kendi protein hedefinin ancak %55–75'ini veriyordu (kısmen düzeltildi)

- **Kanıt:** Ölçüm betiği, düzeltmeden önce:

  | Kişi (hedef, protein) | Menülerin proteini | Hedefin %80'ini geçmeyen menü | Yağ > %38 olan menü |
  |---|---|---|---|
  | Kadın 1.230 kcal, 111 g | 64–110 g | 14 / 16 | 7 |
  | Kadın 1.600 kcal, 122 g | 77–135 g | 7 / 16 | 7 |
  | Erkek 2.020 kcal, 142 g | 87–198 g | 7 / 16 | 3 |

  Haftalık otomatik plan da düşük: kadın 1.230 kcal için 56–79 g (hedef 111 g).

  Nedeni: ölçeklemede ekmek, pilav, patates ve meyve büyüyor, protein kaynağı büyümüyordu.
- **Düzeltme:** `menuler.js` içinde tuz adımlarından sonra bir protein dengesi adımı (`PROTEIN_DENGE`) çalışır:
  - Her öğünün kalorisi korunur.
  - Proteini düşük dolgu (protein enerjisi < %17) çeyrek porsiyon küçülür, ama en çok yarısına kadar.
  - Yerine öğünün protein kaynağı büyür (en çok iki katı) ya da az tuzlu bir protein eklenir (süzme yoğurt, lor, kefir).
  - Tuz sınırı ve öğün bütçesi korunur. Böbrek hastalığında adım hiç çalışmaz.
  - Menü notunda "Protein için eklendi: …; azaltıldı: …" yazar.
- **Sonuç** (ortalama protein):
  - erkek 2.020 kcal: ~118 → ~133 g (hedefin %94'ü)
  - kadın 1.600 kcal: ~100 → ~111 g (%91)
  - kadın 1.230 kcal: ~77 → ~80 g
- **Kalan:** 1.230 kcal'de sabit kalemler (iki yumurta, salata, ayran, meyve) bütçeyi dolduruyor. Dolgu zaten çeyrek dilim ekmeğe inmiş, protein için yer kalmıyor.
- **Öneri** (yemek kataloğu oturumu ya da sonraki iş):
  - 1.200–1.400 kcal için ayrı, yalın proteinli menüler: yumurta beyazı, lor, tavuk, balık, baklagil.
  - Yağ oranı %38'in üstünde olan menülerde (tereyağlı pilav, tam yağlı peynir, zeytin) içerik düzeltmesi.
  - Haftalık otomatik plana (`tarifler.js` `gunuDoldur`) aynı protein dengesi. Tarif kataloğu öbür oturumun alanına yakın olduğu için dokunmadım.

### P1-3. Plato kartı ile kilo kartı çelişiyordu (düzeltildi)

- **Kanıt:** `plato-ilerleme-once-gece.png`. `y9-plato` profilinde Bugün'deki kilo kartı "−0,7 kg bu hafta" derken plato kartı "iki haftada 0,0 kg; tartı 10 gündür yerinde" diyordu.
- **Neden:** Trend üstel ortalamadır (α = 0,1) ve tartının gerisinden gelir; plato ise ham tartıların eğiminden hesaplanır. İkisi de doğru, ama yeni başlayan için açıklamasız çelişki.
- **Düzeltme:** Haftalık trend −0,2 kg'dan fazla iniyorsa plato kartına tek satır eklenir: "Kilo kartındaki trend birkaç gün daha inebilir: trend son haftaların ortalamasıdır, tartının gerisinden gelir."

### P1-4. Mebran gerçekçi olmayan hız ve telafi sorularını yanlış konuya yönlendiriyordu (düzeltildi)

- **Kanıt** (`cevapla`):
  - "1 ayda 15 kilo vermek istiyorum" → "iş hayatı konusunu bilmiyorum".
  - "Bugün hiç yemek yemeyeceğim" → "Sanırım şunlardan birini kastettin".
  - "3000 kalori yedim, telafi için yarın aç kalayım mı" → belirsiz.
- **Düzeltme:**
  - `taban` niyetine hız ve aç kalma ifadeleri eklendi. Hız sorusunda kişinin kilosuna göre güvenli hız hesaplanır: "haftada 0,5–1,1 kg, ayda 2,1–4,2 kg; daha hızlısının büyük kısmı su ve kas".
  - `zorGun` niyeti telafi sorusunu yakalar ve "Telafi için aç kalma…" der.
  - Eski bir hata da giderildi: "ama Erkeklerde" yerine "ama erkeklerde".

### P1-5. Beden imgesi sıkıntısı tartı-su cevabı alıyordu (düzeltildi)

- **Kanıt:** "Kendimi çok şişman ve iğrenç hissediyorum" sorusu "Tartıdaki ani artış çoğu zaman su…" cevabını alıyordu.
- **Düzeltme:** `moral` niyeti "iğrenç", "kendimi şişman", "bedenimden nefret" gibi ifadeleri yakalar. Beden imgesi cevabı verilir ve "uzun sürüyorsa bir uzmanla konuş" cümlesi eklenir.

## P2: iyileştirmeler

Yapılanlar:

| No | Bulgu | Düzeltme | Kaynak |
|---|---|---|---|
| P2-1 | Plato listesi yalnız "yanlış yapıyor olabilirsin" maddelerinden oluşuyordu | Önce suçlamayan iki madde: **Mezura** ("bel inceliyorsa yağ gidiyor") ve yalnız kadında **Adet dönemi** | — |
| P2-2 | "Hızlı" (haftada %1) normal kiloda ve yaşlıda da açıktı | BKİ < 25 ve 65 yaş üstünde kilitli, nedeni yazılı; `plan()` ve Hall yolu en çok Dengeli hızla hesaplar. Görüntü: `kurulum-hiz-bki24-*.png` | Helms 2014; Forbes 2000; ESPEN/EASO 2022 |
| P2-3 | Kalp hastalığında sodyum 2.000 mg'dı, sıvı uyarısı yoktu | Sodyum 1.500 mg; doktor notu "kalp yetersizliğinde sıvı sınırı olabilir, su hedefini doktorunla kontrol et" | AHA 2021; ESC 2021 |
| P2-4 | Zayıflama iğnesi (GLP-1) kullanan için akış yoktu; Mebran "ben ilaç öneremem" deyip kalıyordu | Sağlık seçeneği "Zayıflama iğnesi kullanıyorum (GLP-1 ilacı)"; protein kademesi yok (baştan 1,6 g/kg); doktor notu: önce protein, su, taban kcal'in altına inmeme, kuvvet çalışması; hamilelikte "kullanılmaz" notu. Mebran'ın GLP-1 cevabına "Kullanıyorsan…" cümlesi | Mozaffarian 2025; Wilding 2021 (STEP 1) |
| P2-5 | Lif hedefi 1.000 kcal başına 14 g olduğu için 1.200 kcal'de 17 g'a iniyordu | Günde en az 25 g (`lifHedefi`) | EFSA 2010; DSÖ 2023 |

Önerilenler (yapılmadı; tasarım ya da başka oturum gerekiyor):

- **P2-6. Kurulumda yeme bozukluğu ön sorusu.** Uygulama kısıtlamayı davranıştan sonradan yakalıyor (aşırı kısıtlama kartı, Mebran). Kurulumda tek, nazik bir soru (SCOFF benzeri) riskli kişiyi baştan korur. Yeni ekran olduğu için koordinatör tasarımı gerekir.
- **P2-7. Hamilelik ve emzirmede su.** Su hedefi kayıt modunda değişmiyor. EFSA 2010'a göre hamilelikte +300 ml, emzirmede +700 ml gerekir. Hangi dönem olduğu bilinmediği için şimdilik not önerilir; ileride "hamile / emziriyorum" ayrımı yapılabilir.
- **P2-8. 1.200 kcal menülerinde gülünç porsiyonlar.** Ölçekleme ekmeği çeyrek dilime (7,5 g), pilavı 37 g'a indirebiliyor. Kalemlerin alt sınırı (ör. ekmek en az bir dilim, yoksa kalem çıkar) ya da düşük kalori için ayrı menüler gerekir. Menü içeriği yemek kataloğu oturumunun alanına yakın.
- **P2-9. Haftalık plan proteini.** P1-2'deki "Kalan" maddesine bakın (`tarifler.js`).

## Yenilikler (kapsam genişletmesi, 17 Aralık)

Kullanıcı isteği: "her hücresi, sekmesi, alt sekmesi elden geçirilsin, yenilikler eklensin". Önerilen fikirlerin her biri tek tek değerlendirildi. Bir kısmı zaten vardı; yeni olanlar eklendi.

| Fikir | Durum | Nerede |
|---|---|---|
| Tabak modeli ve öğün dengesi | **Yeni** | Öğünler (her ana öğünde tabak satırı), İlerleme > Beslenme ("Tabağın dengesi") |
| Protein dağılımı | **Yeni** | İlerleme > Beslenme, protein kartı (öğün başına dört çubuk ve öğün payı çizgisi), rapor |
| Lif | **Yeni** (gösterim) | "Tabağın dengesi" kartında lif satırı; hedef en az 25 g (P2-5) |
| Besin çeşitliliği puanı | **Yeni** | İlerleme > Beslenme ("Besin çeşitliliği", dokuz grup, balık ve baklagil önerisi), rapor |
| Uyku ve kilo ilişkisi | **Yeni** | İlerleme > Kilo ("Uyku ve tartı": 14 gece, kısa gece sayısı, kısa geceden sonraki sabah farkı) |
| Diyetisyene PDF özet | **Geliştirildi** | Doktor raporuna "Protein, öğün başına" ve "Beslenme kalitesi" bölümleri; tek A4 korunuyor |
| Açlık ve tokluk ölçeği | Zaten vardı | Ara öğünde "Neden yedin?" ve açlık ölçeği (`koc.js`) |
| Duygusal yeme günlüğü | Zaten vardı | "Neden yedin?" etiketleri ve duyguya bağlanan eğer–o zaman planları |
| Haftalık alışkanlık hedefi | Zaten vardı | Başlangıç programı (dört hafta), haftanın özeti |
| Plato ve koruma koçluğu | Vardı, geliştirildi | Plato kartı (P1-3, P2-1), bakım modu ve mini toparlanma |
| Dışarıda yemek | Zaten vardı | Bilgi kartı ve ders (`disarida.js`), Mebran |
| Ramazan | Zaten vardı | Daha > Modlar > Ramazan modu |
| Vardiya | Yok, önerildi | Gece vardiyası için öğün saatleri kurulumdaki gün düzeniyle kısmen karşılanıyor |
| Stres ve kilo | Kısmen | Eğer–o zaman planı "Stres" duygusuna bağlanabiliyor; stres ölçümü verisi olmadığı için kart yok |
| Ölçü odaklı motivasyon | Zaten vardı | İlerleme > Vücut (ölçü değişimi, kilo dışı ilerleme), plato kartında Mezura maddesi |

### Hesap ve kaynaklar

- **Tabak** (`js/beslenmeKalite.js`). Ana öğünde yarım tabak sebze, çeyrek protein, çeyrek tahıl (TÜBER 2022, Harvard Healthy Eating Plate). Sebze 80 g porsiyonla sayılır (`calc.js kalemSebzePorsiyon`). Protein öğün payı: planın proteini çarpı öğün dağılımı. Payın %60'ının altı "az" sayılır. Kalorinin yarısından fazlası tahıldan geliyorsa "fazla" sayılır. Her öğünde tek öneri çıkar, öncelik sırası sebze, protein, tahıl.
- **Protein dağılımı.** Öğün başına 25–30 g, kas protein sentezini en iyi uyaran miktardır (Mamerow 2014; Paddon-Jones ve Rasmussen 2009).
- **Çeşitlilik.** Dokuz grup ve son 7 gün (FAO 2021 Minimum Dietary Diversity, sadeleştirilmiş). Balık haftada iki kez, baklagil haftada en az iki gün önerilir (TÜBER 2022, AHA 2021).
- **Uyku ve tartı** (`js/uykuTarti.js`). Son 28 gecenin uyku kaydına o sabahın tartısı eşlenir. Tartının trendden sapması kısa (7 saatin altı) ve yeterli gecelerde ayrı ayrı ortalanır; her grupta en az iki sabah gerekir. Yalnız iki grubun farkı gösterilir: hızlı kayıpta trend gerçek kilonun gerisinde kaldığı için mutlak sapma yanıltır. Kart neden-sonuç kurmaz ("çoğunlukla su ve iştahtır, yağ değil"). Kaynaklar: Spiegel 2004, Nedeltcheva 2010.
- **Kayıt modu** (hamilelik): yeni kartlar "hedef" kelimesini kullanmaz (test edildi). Dengeli tabak hamilelikte de önerilir.

### Görsel işçilik

- Tabak çizimi SVG'dir. Dilimler merkezden doluluk oranı kadar dolar. Renkler uygulamanın besin renkleridir: sebze yeşil, protein mor, tahıl karbonhidrat sarısı.
- Kartlarda tek öneri cümlesi var, ipucu kalabalığı yok. Rakamlar tabular yazılır, ikinci renk yalnız birimlerde kullanılır.
- Uyku çubuklarında 7 saat kesik çizgiyle gösterilir. Kısa geceler turuncudur (uyarı rengi; kırmızı yalnız güvenlik için).
- Görüntüler: `ilerleme-beslenme-*`, `ilerleme-kilo-*`, `ogunler-*`, `daha-rapor-*`, `rapor-a4-*` (envanter klasörü).

### "Tabağın dengesi" kartı, üçüncü sürüm: çizilmiş bölmeli tabak (18 Aralık)

- **Neden:** Kullanıcı ikinci sürümün fotoğrafını reddetti: "çok karışık", "yemekler üst üste binmiş". Halka beğenildi ve aynen kaldı.
- **Arama:** Pexels, Unsplash ve Wikimedia Commons tarandı (bölmeli tabak, MyPlate, "Partition plates"). Ölçütleri karşılayan tek fotoğraf yok: tam üstten, sade, yemekler ayrık, çatal-bıçak ve sos yok, tabak kesilmemiş.
- **Çözüm:** `tools/tabak-cizim.py` ile kendi çizimimiz. Bölmeli beyaz tabak: sağ yarı salata, sol üst bulgur, sol alt ızgara tavuk. Yemekler birbirine ve duvara değmiyor, aralarda tabak zemini görünüyor. Yumuşak gölge, doku, sol üstten ışık var. 25 KB.
- **Hizalama:** Bölme duvarları halka bölümlerinin açısında (dikey duvar -90/90, sol yatay duvar 180), halkanın boşlukları duvarların hizasına düşüyor. Eksik yemek maskesinin çokgenleri (`TABAK_YEMEK`) çizim betiğinin çıktısı.
- **Adaylar:** A bölmeli beyaz porselen (uygulandı), B düz tabak ve aralıklı yemek, C bölmeli krem taş seramik. Görüntü: `docs/tasarim/onay/diyetisyen/tabak-adaylar.jpg`.
- **Görüntüler:** `docs/tasarim/onay/diyetisyen/tabak-<eksik|dengeli|bos>-<412|360>-<gece|gun>.jpg` yenilendi.

### "Tabağın dengesi" kartında gerçek tabak fotoğrafı (17–18 Aralık, ikinci sürüm; yerini çizim aldı)

İlk sürüm üç fotoğrafın birleştirmesiydi. Kullanıcı "çok yapay, özensiz" buldu: ışık ve ölçek tutmuyor, gri örtü yemeği kirletiyor, kesik çizgiler ucuz duruyor, tabak kenarı gerçek değil. İkinci sürümde:

- **Tek gerçek fotoğraf.** Pexels 8051852, Shamil Ahamed: tam üstten, doğal ışıkta tek tabak; sağ yarı salata, sol üst pilav, sol alt ızgara tavuk. Pexels ve Commons'ta yaklaşık 35 aday denendi. Tabağın tamamı kadrajda olan ve düzeni tabak modeline en yakın olan bu çıktı; diğerleri ya eğik çekimdi ya kâseydi ya da tabak kadrajdan taşıyordu.
- **Görsel.** `img/tabak-modeli.webp`: 540 px, saydam zemin, 47 KB, `loading="lazy"`. Betik `tools/tabak-modeli.py`: rembg ile dekupe, Hough ile tabak dairesi, bıçak elle ölçülen çokgenle tam opak. Fotoğrafın içeriği değiştirilmedi. Kaynak `docs/gorsel/KAYNAKLAR.md` sonunda.
- **Eksik bölüm.** Gri örtü yok. Aynı fotoğrafın soluk kopyası (gri ton %78, parlaklık 0,85) yalnız o yemeğin üstüne biniyor. Maske fotoğraftaki gerçek yemek kenarından çizildi ve 1,8 birim bulanık; düz çizgi yok. Dolu bölüm canlı kalıyor.
- **İlerleme.** Tabak kenarının dışında ince bir halka, uygulamanın renkleriyle (sebze yeşil, protein mor, tahıl turuncu). Kesik çizgi yok. Halka fotoğrafın arkasında olduğu için taşan marul ve bıçak üstüne biniyor; bu derinlik veriyor.
- **Derinlik.** Tabağın altında iki katmanlı yumuşak zemin gölgesi; Gün temasında sıcak ve hafif.
- **Etiketler.** Fotoğrafın altında üç sütun: ad, büyük yüzde, gram. Tahıl çeyreği aşınca "fazla" yazar (uyarı rengi). Eksik bölümün noktası içi boş.
- **Mebran'a sor.** Başlığa dokununca Mebran "Tabak dengesi ne?" sorusunu açıyor; yanında küçük bir "?" var.
- **Metin.** Öneri tek kısa cümle, ör. "Günde 1,8 porsiyon sebze; her öğüne bir kâse salata ekle." Boş durum: "Yarısı sebze, çeyreği protein, çeyreği tahıl. 3 gün yazınca senin tabağın."
- **Görüntüler** (`docs/tasarim/onay/diyetisyen/`; 412 ve 360 px, iki tema):
  - eksik bölümlü tabak: `tabak-eksik-<412|360>-<gece|gun>.jpg`
  - dengeli tabak: `tabak-dengeli-*`
  - boş durum: `tabak-bos-*`

### Önerilen sonraki adımlar (yapılmadı)

- **Haftanın özetine beslenme kalitesi satırı.** Bir satırda tabak ve çeşitlilik önerisi. Kelime bütçesi ve koordinatör tasarımı gerekir.
- **Yatış hatırlatması.** Uyku kartı kısa geceleri gösteriyor; isteğe bağlı bir "yatma vakti" bildirimi bunu tamamlar (APK).
- **Vardiya düzeni.** Gece çalışan için öğün dağılımı ve uyku bandı.

## Metin standardı (18 Aralık, kullanıcı: "çok yazı gözümü yoruyor")

**Kural.**
- Kart başına en çok bir kısa koç cümlesi, 12 kelimenin altında.
- Açıklama "Nasıl?" bağlantısının ya da Mebran'a sor girişinin arkasında.
- Tekrar eden alt yazı, birim açıklaması ve bariz bilgi yok.
- Sayılar büyük, etiketler kısa ("ort.").

**Ölçüm.** `tools/kelime-butcesi.mjs` ile yapıldı.
- Önce: v1.20 dalı, tabak ikinci sürümü (0eda05f5); demo ve yolculuk-15, 390 px, 13:00.
- Sonra: demo, yeni, yolculuk-15 ve tarti-30 profilleri; saat 08, 13 ve 20; 390 px.
- Değerler her ekranın en yüksek kelime sayısı.

| Ekran | Önce | Sonra | Azalış | Sınır (eski → yeni) | Ne kısaldı | Görüntü |
|---|---|---|---|---|---|---|
| Bugün | 119 | 116 | %3 | 120 → 118 | Öğün satırlarındaki yemek adı özeti kalktı (kcal kalıyor). | [önce](tasarim/onay/diyetisyen/metin/bugun-once-gece.jpg), [sonra gece](tasarim/onay/diyetisyen/metin/bugun-sonra-gece.jpg), [sonra gün](tasarim/onay/diyetisyen/metin/bugun-sonra-gun.jpg) |
| Öğünler | 201 | 179 | %11 | 200 → 182 | Porsiyonun yanındaki gram kalktı ("2 adet (orta)"). Tabak satırı kısaldı ("Tabağın yarısı sebze olsun"). Sodyum yalnız sınıra yaklaşınca görünüyor. | [önce](tasarim/onay/diyetisyen/metin/ogunler-once-gece.jpg), [sonra gece](tasarim/onay/diyetisyen/metin/ogunler-sonra-gece.jpg), [sonra gün](tasarim/onay/diyetisyen/metin/ogunler-sonra-gun.jpg) |
| İlerleme > Özet | 100 | 88 | %12 | 220 → 90 | "Bu hafta" etiketleri kısaldı ("Kalori ort."), "son 7 gün" kalktı. Tartı düğmesi "Düzenle" oldu. Rozet rafında tarih yok. | [önce](tasarim/onay/diyetisyen/metin/ilerleme-ozet-once-gece.jpg), [sonra gece](tasarim/onay/diyetisyen/metin/ilerleme-ozet-sonra-gece.jpg), [sonra gün](tasarim/onay/diyetisyen/metin/ilerleme-ozet-sonra-gun.jpg) |
| İlerleme > Kilo | 117 | 92 | %21 | 220 → 94 | Harcama kartındaki "Hedefin N kcal, bu harcamaya göre." kalktı. Uyku kartında lejant kalktı, kutular ve öneri tek kısa cümle oldu. | [önce](tasarim/onay/diyetisyen/metin/ilerleme-kilo-once-gece.jpg), [sonra gece](tasarim/onay/diyetisyen/metin/ilerleme-kilo-sonra-gece.jpg), [sonra gün](tasarim/onay/diyetisyen/metin/ilerleme-kilo-sonra-gun.jpg) |
| İlerleme > Beslenme | 188 | 144 | %23 | 220 → 146 | Kalori dağılımında "altı / üstü" aralıkları ve "N günün dağılımı" başlığı kalktı; "günlük ort." oldu. Tabak kartındaki üç satır kalktı, dengeli öğün sayısı başlıkta. Çeşitlilikte "N gün" yazısı yerine yedi bölmeli çubuk var. Öneriler tek kısa cümle. | [önce](tasarim/onay/diyetisyen/metin/ilerleme-beslenme-once-gece.jpg), [sonra gece](tasarim/onay/diyetisyen/metin/ilerleme-beslenme-sonra-gece.jpg), [sonra gün](tasarim/onay/diyetisyen/metin/ilerleme-beslenme-sonra-gun.jpg) |
| İlerleme > Vücut | 130 | 115 | %12 | 220 → 118 | "Kilo dışı ilerleme"de aynı sekmede tekrar eden bel satırı kalktı. Satırlarda yalnız değişim var (aralık ipucunda). Önce 2 satır gösteriliyor. "geçen haftadan" ve "Hedef 8.500 adım" kısaldı. | [önce](tasarim/onay/diyetisyen/metin/ilerleme-vucut-once-gece.jpg), [sonra gece](tasarim/onay/diyetisyen/metin/ilerleme-vucut-sonra-gece.jpg), [sonra gün](tasarim/onay/diyetisyen/metin/ilerleme-vucut-sonra-gun.jpg) |
| Ölçüm | 91 | 86 | %5 | 220 → 88 | "Yalnız bu telefonda" kilit simgesine taşındı (ekran okuyucuda aynı yazı). "Toplam N cm inceldin" ve "4 ölçü, 5 dakika" oldu. | [önce](tasarim/onay/diyetisyen/metin/vucut-once-gece.jpg), [sonra gece](tasarim/onay/diyetisyen/metin/vucut-sonra-gece.jpg), [sonra gün](tasarim/onay/diyetisyen/metin/vucut-sonra-gun.jpg) |
| Daha | 217 | 175 | %19 | 220 → 178 | 14 satırdaki bariz alt yazı kalktı ("Sor, kaydet, öneri al.", "BKİ, harcama, makro", "Excel için" gibi). Program özeti, yedek ve oruç kartı kısaldı. | [önce](tasarim/onay/diyetisyen/metin/daha-once-gece.jpg), [sonra gece](tasarim/onay/diyetisyen/metin/daha-sonra-gece.jpg), [sonra gün](tasarim/onay/diyetisyen/metin/daha-sonra-gun.jpg) |

**Yeni sınırlar.** `tools/kelime-butcesi.mjs` `BUTCE` içinde, `tests/sira13.test.mjs`'te sabit. Hepsi eski sınırın altında; İlerleme'nin dört sekmesinde ve Ölçüm'de eski sınırın en az %25 altında.

**%25'e varmayan ekranlar.** Bugün, Öğünler, Özet, İlerleme > Vücut ve Ölçüm'de kalan yazının çoğu, testle sabitlenmiş koordinatör kararı. Bunlara dokunmadım; değişmeleri için koordinatör kararı gerekir:
- "Bugünün görevi · 1/3 tamam" (C10)
- adım kutusunda "N kcal hareket" (Denetim 8)
- "Ölçü günü N gün sonra" (Ö TUR 1)
- "Hedef 0,5: belin 91 cm. N cm kaldı." (C25)
- "N hazır menü, hedefine göre"
- haftalık bütçede "(N gün kayıt)" (P0-4)
- ölçü rozetinde önce 4 bölge (Ö-07)
- harcama kartının öğrenme cümlesi (C31)
- "Kahvaltıya ekle" (C15)

Mebran'ın şeridi ve topu (hareket ajanı), yemek adları ve porsiyon adları (katalog oturumu) da kapsam dışı kaldı.

**Mebran'a sor.**
- "Tabağın dengesi" kartında başlığa dokununca "Tabak dengesi ne?" soruluyor.
- "Uyku ve tartı" kartında başlığa dokununca "Uyku kiloyu nasıl etkiler?" soruluyor.
- İkisinde de başlığın yanında küçük bir "?" var. Mevcut `data-mebran-sor` düzeneği kullanılıyor.
- Diğer kaldırılan yazılar ya tekrardı (bel satırı, aralıklar, alt yazılar) ya da zaten bir "Nasıl?" bağlantısının yanındaydı.

**Görüntüler.** `node tools/metin-cekim.mjs <once|sonra>` ile çekildi; demo profili, 412 px, saat 13:00. Önce: Gece. Sonra: Gece ve Gün.

## Detay cilası (17 Aralık, koordinatör: "kalite detaylarda saklıdır")

**Ölçüm aracı.** `tools/detay-tarama.mjs` her ekranı 360 ve 412 px genişlikte, Gece ve Gün temalarında tarar. Ekranlar: beş sekme, İlerleme'nin dört alt sekmesi, Daha'nın 23 alt sayfası, Planım'ın sekiz bölümü, haftanın özeti, program günleri ve sağlık. İlk gün (`tarti-1`) ve ilk hafta (`tarti-7`) profilleriyle grafiklerin tek nokta ve boş hâllerine de bakar. Ölçtükleri:

- binme: `binme-tarama.mjs` ile aynı ölçüm
- yatay taşma
- dokunma hedefi: etkin isabet alanı, ::before genişletmesi dahil
- binlik ayıracı eksik sayı
- "…" ile kesilen metin
- küçük yazıda WCAG AA kontrastı

`tools/cila-cekim.mjs` önce ve sonra görüntülerini çeker (`docs/tasarim/onay/diyetisyen/cila/`).

**Ölçüm (benzersiz bulgu, önce → sonra):** kontrast 13 → 0, kesik metin 4 → 0, binme 2 → 0 (ikisi de kapalı `<details>` yüzünden sahteydi), yatay taşma 0 → 0, dokunma hedefi 67 → 44. Kalan 44 hedefin hepsi aşağıdaki "Bilerek bırakılanlar" listesinde ya da yan yana dizili hedefler: komşu düğmenin isabet alanı ölçüm noktasına düşüyor (dönem hapları, "Dünkü" hapları, ikon düğmeleri). Sayı biçimi 2 → 0; ikisi de muaf tutulan sahte bulguydu.

Grafiklerde yazı binmesi, eksen ve etiket çakışması ve yatay taşma bulunmadı; tek nokta ve boş hâller düzgün.

| Ekran | Sorun | Düzeltme | Görüntü |
|---|---|---|---|
| Bugün, Mebran şeridi (360 px) | "Su içme vakti." kelime kelime alt alta diziliyordu: metnin esneme tabanı 0 olduğu için satır kırılması hiç devreye girmiyordu | Metne alt genişlik (9em); sığmayınca soru düğmesi alt satıra iner | [önce](tasarim/onay/diyetisyen/cila/bugun-mebran-serit-once.jpg), [sonra](tasarim/onay/diyetisyen/cila/bugun-mebran-serit-sonra.jpg) |
| Öğünler, öneri listesi (360 px) | "Süzme yoğurt (yağsız /…", "Yüksek proteinli süt iç…" tek satırda kesiliyordu | Liste başlığı iki satıra kadar kırılır, ancak ondan uzunsa "…" (tüm liste satırları) | [önce](tasarim/onay/diyetisyen/cila/ogunler-uzun-ad-once.jpg), [sonra](tasarim/onay/diyetisyen/cila/ogunler-uzun-ad-sonra.jpg) |
| Daha > Hesap verme ortağı (360 px) | "Pazartesi özetimi paylaşmak isti…" kesiliyordu | Aynı kural | [önce](tasarim/onay/diyetisyen/cila/daha-ortak-uzun-ad-once.jpg), [sonra](tasarim/onay/diyetisyen/cila/daha-ortak-uzun-ad-sonra.jpg) |
| Daha > Bilgi kartları (360 px) | "Protein seni tok tutar, kasını ko…" kesiliyordu | Aynı kural | [önce](tasarim/onay/diyetisyen/cila/daha-kartlar-uzun-ad-once.jpg), [sonra](tasarim/onay/diyetisyen/cila/daha-kartlar-uzun-ad-sonra.jpg) |
| Koç kartları (Gün teması) | Seviye yazısı ("Koçun notu", "3. hafta", "Güvenli sınır") açık maviydi, kontrast 2,45; sağlık kartında 2,23 | Gün'de koyu mavi #3A56C4 ve koyu mercan #B54A1F (4,5 üstü) | [önce](tasarim/onay/diyetisyen/cila/koc-karti-seviye-gun-once.jpg), [sonra](tasarim/onay/diyetisyen/cila/koc-karti-seviye-gun-sonra.jpg) |
| Daha, yedek durumu (Gün) | "Güvende" açık yeşil, kontrast 1,99 | #1B7F4B | [önce](tasarim/onay/diyetisyen/cila/daha-yedek-durumu-gun-once.jpg), [sonra](tasarim/onay/diyetisyen/cila/daha-yedek-durumu-gun-sonra.jpg) |
| İlerleme > Beslenme, kalori grafiği (Gün) | Durum yazısı "Hedef 1.990 kcal" yeşil, kontrast 3,48 | Turuncu ve mercan gibi yeşil durum yazısı da Gün'de koyulaşır (--g-aralik-yazi #1B7F4B, bütün grafikler) | [önce](tasarim/onay/diyetisyen/cila/beslenme-kalori-durum-gun-once.jpg), [sonra](tasarim/onay/diyetisyen/cila/beslenme-kalori-durum-gun-sonra.jpg) |
| Planım > Aşamalar | Şimdiki aşamanın numarası mercan üstünde beyaz, kontrast 2,6 | Numara zemini koyu mercan #C9472B | [önce](tasarim/onay/diyetisyen/cila/planim-asama-no-once.jpg), [sonra](tasarim/onay/diyetisyen/cila/planim-asama-no-sonra.jpg) |
| Ölçüm, manken paneli | "son ölçüden" yeşil hapta Gece'de 4,30; değer Gün'de 4,03 | Hap yazısı hap rengini alır; Gün'de koyu yeşil #14724A | [önce](tasarim/onay/diyetisyen/cila/olcum-fark-hapi-gun-once.jpg), [sonra](tasarim/onay/diyetisyen/cila/olcum-fark-hapi-gun-sonra.jpg) |
| Bugün, "Dünkü" hapı ve rozet satırı | Dokunma alanı 32 px yüksek | Görünüm aynı, isabet alanı 44 px (::before genişletmesi); kesik çizgi etkin alanı gösterir | [önce](tasarim/onay/diyetisyen/cila/bugun-dunku-gibi-dokunma-once.jpg), [sonra](tasarim/onay/diyetisyen/cila/bugun-dunku-gibi-dokunma-sonra.jpg) |
| İlerleme > Kilo, dönem hapları ve "Değerler" | 1A, 3A, 6A, 1Y 32 px; "Değerler" 36 px; "Nasıl?" 38 px geniş | Aynı kalıp, 44 px | [önce](tasarim/onay/diyetisyen/cila/ilerleme-kilo-dokunma-once.jpg), [sonra](tasarim/onay/diyetisyen/cila/ilerleme-kilo-dokunma-sonra.jpg) |
| Koç kartı kapat düğmesi | 32 × 32 | Aynı kalıp, 44 × 44 | [önce](tasarim/onay/diyetisyen/cila/koc-karti-kapat-dokunma-once.jpg), [sonra](tasarim/onay/diyetisyen/cila/koc-karti-kapat-dokunma-sonra.jpg) |
| Ortak: ikon düğmesi, kutu eylemi, görev metni, plan simgesi | 36–40 px | Aynı kalıp | — |
| Öğünler, şablon çipi (Gün) | "Her zamanki kahvaltım" mor yazı, kontrast 3,84 (18 Aralık ikinci tarama) | Koyu mor #6D3FD9 (5,6) | — |

**Bilerek bırakılanlar:**

- Su bardakları (7 × 22 px) ve sebze kutuları (22 × 22 px) yan yana dizili hedefler. İsabet alanları 44 px'e genişletilmiş durumda, ölçüm bunları komşuyla çakıştığı için sayıyor. Yanlarında 44 px'lik artı ve eksi düğmeleri var.
- 7 günlük takvim hücreleri (41 px) ve çipler (39–40 px) yalnız 360 px'te 44'ün biraz altında kalıyor. Sıra düzeni bozulmasın diye dokunulmadı.
- Mankendeki SVG ölçü etiketleri (34 px yüksek) bölge seçimine ikinci yol; asıl yol aşağıdaki liste.
- Mebran'ın ipucu balonu Mebran oturumunun alanında.
- Planım'daki "1000 IU" kullanıcının kendi plan metni; "EN 13402" bir standart adı. İkisi de sayı biçimi denetiminden muaf tutuldu.
- Tarama aracı düzeltmesi: kapalı `<details>` içindeki yazı görünmez ama Chrome kutusunu veriyor. Bu yüzden Ölçüm'de sahte bir "binme" çıkıyordu; `binme-tarama.mjs` ve `detay-tarama.mjs` artık bu içeriği saymıyor.

## Hücre hücre envanter

Her ekran, sekme, alt sayfa ve Planım bölümü, yolculuk-15 profiliyle (yapay, programın 15. günü) 412 px telefonda çekildi.

- Araç: `node tools/envanter-cekim.mjs <once|sonra> [--kok eski-ağaç] [--tema gece|gun] [--sadece ad]`.
- Önce: v1.19.0 ağacı, gece teması. Sonra: bu dal, gece ve gün temaları.
- Kenar durumlar (zayıf, ergen, hamile, BKİ 24, plato) ayrı profillerle çekildi: `docs/tasarim/onay/diyetisyen/*.png`.
- "Değişmedi" yazan satır incelendi ve diyetisyen gözüyle yeterli bulundu. Sonra görüntüsü, bu satırlarda bir şeyin bozulmadığını gösterir.

| Ekran | Diyetisyen ne görmek ister | Önce (v1.19.0) | Değişen | Görüntü |
|---|---|---|---|---|
| Kurulum: karşılama | Ne yapacağını ve verinin telefonda kaldığını tek ekranda söylesin | Var, sade | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/kurulum-hosgeldin-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/kurulum-hosgeldin-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/kurulum-hosgeldin-sonra-gun.jpg) |
| Kurulum: ad | Kısa ve isteğe bağlı | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/kurulum-ad-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/kurulum-ad-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/kurulum-ad-sonra-gun.jpg) |
| Kurulum: cinsiyet | Neden sorulduğunu söylesin (formül) | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/kurulum-cinsiyet-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/kurulum-cinsiyet-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/kurulum-cinsiyet-sonra-gun.jpg) |
| Kurulum: yaş | Ergene kalori kısıtlaması verilmesin | 15 yaş seçilebiliyor, yetişkin formülü ve açık veriliyordu | En az 18 yaş; "büyüme çağında kısıtlama önerilmez" notu (P0-2) | [önce](tasarim/onay/diyetisyen/envanter/kurulum-yas-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/kurulum-yas-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/kurulum-yas-sonra-gun.jpg) |
| Kurulum: boy | Cetvelle kolay giriş | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/kurulum-boy-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/kurulum-boy-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/kurulum-boy-sonra-gun.jpg) |
| Kurulum: kilo | Sabah aç karnına tartı ipucu | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/kurulum-kilo-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/kurulum-kilo-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/kurulum-kilo-sonra-gun.jpg) |
| Kurulum: sağlık | İlaç ve hastalıklar plana yansısın | Diyabet, insülin, tansiyon, böbrek, kalp, hamilelik | "Zayıflama iğnesi (GLP-1)" seçeneği; kalpte sodyum 1.500 mg ve sıvı notu (P2-3, P2-4) | [önce](tasarim/onay/diyetisyen/envanter/kurulum-saglik-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/kurulum-saglik-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/kurulum-saglik-sonra-gun.jpg) |
| Kurulum: hedef kilo | Hedef sağlıklı aralığın altına inmesin | Cetvel 35 kg'a kadar iniyordu | Alt sınır BKİ 18,5; zaten zayıf olana "Hedefin kilonu korumak" ekranı (P0-1) | [önce](tasarim/onay/diyetisyen/envanter/kurulum-hedef-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/kurulum-hedef-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/kurulum-hedef-sonra-gun.jpg) |
| Kurulum: gün düzeni | Öğün saatleri kişiye göre | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/kurulum-gun-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/kurulum-gun-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/kurulum-gun-sonra-gun.jpg) |
| Kurulum: hız | Hız kiloya ve yaşa uygun olsun | "Hızlı" herkese açıktı | BKİ 25 altında ve 65 yaş üstünde "Hızlı" kilitli, nedeni yazılı (P2-2) | [önce](tasarim/onay/diyetisyen/envanter/kurulum-hiz-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/kurulum-hiz-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/kurulum-hiz-sonra-gun.jpg) |
| Kurulum: plan özeti | Sayının ne demek olduğu açık olsun | Hamilede ihtiyacın altında "harcama", zayıfta açık | Hamilede "ihtiyacın bunun üstündedir" notu; zayıfta açık yok, düğme "Başlayalım" (P0-1, P0-3) | [önce](tasarim/onay/diyetisyen/envanter/kurulum-plan-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/kurulum-plan-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/kurulum-plan-sonra-gun.jpg) |
| Bugün | Kalan kalori, protein ve günün tek işi | Var, koç dili iyi; kelime bütçesi sınırda | Değişmedi (yeni metin eklenmedi) | [önce](tasarim/onay/diyetisyen/envanter/bugun-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/bugun-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/bugun-sonra-gun.jpg) |
| Bugün, ilk günler | İlk hafta yalnız yazmayı öğretsin | Var ("1. hafta: sadece yaz") | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/bugun-yeni-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/bugun-yeni-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/bugun-yeni-sonra-gun.jpg) |
| Öğünler | Öğün başına denge geri bildirimi | Yalnız kalori ve makrolar | Her ana öğünde **tabak satırı**: küçük tabak çizimi ve tek öneri ("Tabağın yarısını sebze yap", "Dengeli tabak") | [önce](tasarim/onay/diyetisyen/envanter/ogunler-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/ogunler-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/ogunler-sonra-gun.jpg) |
| İlerleme: Özet | Trend, yol, haftalık değerlendirme | Var; plato kartı kilo kartıyla çelişebiliyordu | Plato kartında trend gecikmesi satırı, önce suçlamayan maddeler (P1-3, P2-1; görüntü `plato-ilerleme-*`) | [önce](tasarim/onay/diyetisyen/envanter/ilerleme-ozet-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/ilerleme-ozet-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/ilerleme-ozet-sonra-gun.jpg) |
| İlerleme: Kilo | Kiloyu yaşam tarzıyla ilişkilendirsin | Kilo, harcama, tartı geçmişi | Yeni **Uyku ve tartı** kartı | [önce](tasarim/onay/diyetisyen/envanter/ilerleme-kilo-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/ilerleme-kilo-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/ilerleme-kilo-sonra-gun.jpg) |
| İlerleme: Beslenme | Beslenme kalitesi: tabak, protein dağılımı, lif, çeşitlilik | Kalori, protein ortalaması, denge, çay | Yeni **Tabağın dengesi** ve **Besin çeşitliliği** kartları; protein kartına öğün başına çubuklar | [önce](tasarim/onay/diyetisyen/envanter/ilerleme-beslenme-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/ilerleme-beslenme-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/ilerleme-beslenme-sonra-gun.jpg) |
| İlerleme: Vücut | Ölçü odaklı motivasyon, kas koruma | Ölçü değişimi, kilo dışı ilerleme, kas koruma, hareket | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/ilerleme-vucut-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/ilerleme-vucut-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/ilerleme-vucut-sonra-gun.jpg) |
| Ölçüm | Ölçü rehberi, bel/boy oranı | Manken, ölçü günü, bel/boy | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/olcum-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/olcum-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/olcum-sonra-gun.jpg) |
| Daha | Ayarlar düzenli, aranabilir | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/daha-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-sonra-gun.jpg) |
| Daha: Profil ve hedefler | Kurulumdaki güvenlik burada da geçerli olsun | Yaş ve hedef serbestti | 18 yaş ve BKİ 18,5 alt sınırı doğrulaması (P0-1, P0-2) | [önce](tasarim/onay/diyetisyen/envanter/daha-profil-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-profil-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-profil-sonra-gun.jpg) |
| Daha: Hesaplamalar | Formüller şeffaf | BKİ, harcama, makro ve kaynaklar | Lif satırı "1.000 kcal başına 14 g, en az 25 g" (P2-5) | [önce](tasarim/onay/diyetisyen/envanter/daha-hesap-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-hesap-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-hesap-sonra-gun.jpg) |
| Daha: Modlar | Bakım, diyet molası, ramazan | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/daha-modlar-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-modlar-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-modlar-sonra-gun.jpg) |
| Daha: Başlangıç programı | Haftalık alışkanlık hedefleri | 4 haftalık görevler var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/daha-program-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-program-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-program-sonra-gun.jpg) |
| Daha: Su | Su hedefi kişiye göre | Var; kalp ve böbrekte doktor notu | Değişmedi (hamilelikte artış P2-7 önerisi) | [önce](tasarim/onay/diyetisyen/envanter/daha-su-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-su-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-su-sonra-gun.jpg) |
| Daha: Hatırlatmalar | Tartı, öğün, günü tamamla | Var | Değişmedi (yatış hatırlatması önerisi aşağıda) | [önce](tasarim/onay/diyetisyen/envanter/daha-hatirlatma-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-hatirlatma-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-hatirlatma-sonra-gun.jpg) |
| Daha: Yemek tercihlerim | Sevdikleri ve sevmedikleri | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/daha-tercih-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-tercih-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-tercih-sonra-gun.jpg) |
| Daha: Hesap verme ortağı | Sosyal destek | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/daha-ortak-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-ortak-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-ortak-sonra-gun.jpg) |
| Daha: Health Connect | Saat ve tartı verisi | Uyku dahil okunuyor | Değişmedi; uyku verisi artık Uyku ve tartı kartını besliyor | [önce](tasarim/onay/diyetisyen/envanter/daha-hc-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-hc-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-hc-sonra-gun.jpg) |
| Daha: Adım | Kademeli adım hedefi | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/daha-adim-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-adim-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-adim-sonra-gun.jpg) |
| Daha: Görünüm | Tema | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/daha-gorunum-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-gorunum-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-gorunum-sonra-gun.jpg) |
| Daha: Haftalık menü | Dengeli, proteinli hafta planı | Var; protein hedefin altında | Değişmedi; hazır menülere protein dengesi eklendi (P1-2), haftalık plan önerisi P2-9 | [önce](tasarim/onay/diyetisyen/envanter/daha-haftalik-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-haftalik-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-haftalik-sonra-gun.jpg) |
| Daha: Hafif tarifler | Proteinli, pratik tarifler | Var | Değişmedi (katalog başka oturumda) | [önce](tasarim/onay/diyetisyen/envanter/daha-kutuphane-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-kutuphane-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-kutuphane-sonra-gun.jpg) |
| Daha: Tariflerim | Kendi tarifini hesaplama | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/daha-tarifler-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-tarifler-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-tarifler-sonra-gun.jpg) |
| Daha: Yemeklerim | Kendi yemekleri | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/daha-yemeklerim-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-yemeklerim-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-yemeklerim-sonra-gun.jpg) |
| Daha: Beden asistanı | Kilo dışı ilerleme (beden) | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/daha-beden-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-beden-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-beden-sonra-gun.jpg) |
| Daha: Mağazadayım | Beden | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/daha-magaza-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-magaza-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-magaza-sonra-gun.jpg) |
| Daha: Eğer–o zaman planları | Zor anlar ve duygusal yeme | Var; duyguya bağlanabiliyor | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/daha-eger-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-eger-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-eger-sonra-gun.jpg) |
| Daha: Bilgi kartları | Sade beslenme bilgisi | Var (uyku, dışarıda yemek dahil) | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/daha-kartlar-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-kartlar-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-kartlar-sonra-gun.jpg) |
| Daha: Doktor raporu | Diyetisyene götürülecek özet | Kilo, ölçü, beslenme ortalaması, tansiyon, tahlil | Yeni **Protein, öğün başına** ve **Beslenme kalitesi** bölümleri; yine tek A4 (bkz. `rapor-a4`) | [önce](tasarim/onay/diyetisyen/envanter/daha-rapor-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-rapor-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-rapor-sonra-gun.jpg) |
| Rapor belgesi (A4) | Tek sayfada okunur | 883 px, tek sayfa | 1.010 px, tek sayfa (yazdırılabilir alan ~1.047 px) | [önce](tasarim/onay/diyetisyen/envanter/rapor-a4-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/rapor-a4-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/rapor-a4-sonra-gun.jpg) |
| Daha: CSV | Veriyi dışa aktarma | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/daha-csv-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-csv-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-csv-sonra-gun.jpg) |
| Daha: Yardım | Terimler sözlüğü | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/daha-yardim-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-yardim-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-yardim-sonra-gun.jpg) |
| Daha: Hakkında | Kaynaklar ve gizlilik | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/daha-hakkinda-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/daha-hakkinda-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/daha-hakkinda-sonra-gun.jpg) |
| Planım: Bugün | Planın güvenli sınıra çekilmesi | "Hedefin güvenli sınıra çekildi" kartı var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/planim-bugun-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/planim-bugun-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/planim-bugun-sonra-gun.jpg) |
| Planım: Öğünler | Plan menüsü dengeli | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/planim-ogunler-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/planim-ogunler-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/planim-ogunler-sonra-gun.jpg) |
| Planım: Takviye | Takviye önerilmesin, yalnız hatırlatılsın | Var, doğru | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/planim-takviye-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/planim-takviye-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/planim-takviye-sonra-gun.jpg) |
| Planım: Alışveriş | Liste | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/planim-alisveris-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/planim-alisveris-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/planim-alisveris-sonra-gun.jpg) |
| Planım: Aşamalar | Gerçekçi duraklar | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/planim-asamalar-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/planim-asamalar-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/planim-asamalar-sonra-gun.jpg) |
| Planım: Kurallar | Suçlamayan kurallar | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/planim-kurallar-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/planim-kurallar-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/planim-kurallar-sonra-gun.jpg) |
| Planım: Tahlil | Değerler doktora yönlensin | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/planim-tahlil-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/planim-tahlil-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/planim-tahlil-sonra-gun.jpg) |
| Planım: Yoğun mod | Riskler ve koşullar açık | Var, doğru | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/planim-yogun-mod-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/planim-yogun-mod-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/planim-yogun-mod-sonra-gun.jpg) |
| 30 gün | Hareket takvimi | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/planim-30-gun-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/planim-30-gun-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/planim-30-gun-sonra-gun.jpg) |
| Program günleri | Günlük görevler | Var | Değişmedi | [önce](tasarim/onay/diyetisyen/envanter/program-gunleri-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/program-gunleri-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/program-gunleri-sonra-gun.jpg) |
| Haftanın özeti | Haftalık değerlendirme | Var | Değişmedi (beslenme kalitesi satırı önerisi aşağıda) | [önce](tasarim/onay/diyetisyen/envanter/haftanin-ozeti-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/haftanin-ozeti-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/haftanin-ozeti-sonra-gun.jpg) |
| Mebran sohbeti | Güvenli, koç dilinde cevap | Hız, aç kalma, telafi ve beden imgesi sorularında yanlış konu | Doğru konuya ve güvenli hıza yönlendiriyor (P1-4, P1-5) | [önce](tasarim/onay/diyetisyen/envanter/mebran-once-gece.jpg), [sonra](tasarim/onay/diyetisyen/envanter/mebran-sonra-gece.jpg), [gün](tasarim/onay/diyetisyen/envanter/mebran-sonra-gun.jpg) |

## Güçlü bulunan yanlar

- Güvenlik sınırları tek yerden geliyor (`plan()`) ve her ekran aynı sayıyı gösteriyor.
- Öğrenme haftası ("1. hafta: sadece yaz") yeni başlayan için çok doğru bir başlangıç.
- Sıçrama kartı ("bir günde bu kadar yağ alınmaz"), dönüş kartı ("önceki 7 günlük emeğin duruyor") ve zor gün cevapları koç dilinde, suçlamıyor.
- Mebran kusma, müshil ve kriz ifadelerinde doğru davranıyor: teşekkür ediyor, yönlendiriyor ve 112'yi hatırlatıyor.
- Tuz yönetimi çok iyi: menüler sodyum sınırında, "az tuzlu pişir" önerileri ve takaslarla.
- Bakım modu ve mini toparlanma, kilo verme sonrası koruma için ileri düzeyde.

## Testler

- **Tabak fotoğrafı ve detay cilasından sonra:**
  - `node --test` (tarayıcı testleri hariç): 1050 testten 1048'i geçti. Kalan iki hata önceden vardı.
  - Tarayıcı testleri tek tek koşuldu. `denetim8-tarayici` 17/17 ve `sira2-tarayici` 7/7 geçti. `sira4-tarayici` 5/6; kalan hata önceden vardı.
  - Temiz: `tasma-denetimi --hizli`, `hikaye-tasma --hizli` (1770 kart), `binme-tarama` (telefon ve tablet, iki tema), `detay-tarama` (kontrast, kesik metin ve binme 0).
  - Kelime bütçesi İlerleme > Beslenme'de 192/220.
- **Kapsam genişletmesinden sonra (önceki koşu):**
  - `node --test` (sira2/sira4-tarayici hariç): 1067 testten 1065'i geçti. Kalan iki hata önceden vardı (aşağıda).
  - `sira2-tarayici` geçti. `sira4-tarayici`: 6 testten 5'i geçti (önceden var olan hata).
  - Temiz: `hamile-tarama` (rapor dahil), `tasma-denetimi --hizli`, `hikaye-tasma --hizli` (1770 kart), `top-denetimi --hizli` (112/112).
  - Kelime bütçesi: yalnız önceden var olan 9 aşım (`yolculuk-15` Bugün 122/120). Yeni kartlarla en yüksek değerler: İlerleme > Beslenme 192/220, İlerleme > Kilo 116/220.
  - Duman testi: 28 adımdan 26'sı geçti. Biri kelime bütçesi. Öteki "Kayıt hızı (Y5)", başka bir oturumun testleri aynı anda çalışırken zaman aşımına uğradı. Tek başına koşulunca + menüsü 300 kcal çipiyle açılıyor (3/3). Bu dal o akışa dokunmuyor.
- Yeni test dosyaları: `tests/diyetisyen-denetim.test.mjs` (12 test), `tests/diyetisyen-yenilik.test.mjs` (6 test).
- **İlk tur (kapsam genişletmesinden önce):**
- `node --test` (sira2/sira4-tarayici hariç): 1061 testten 1059'u geçti.
- `sira2-tarayici`: geçti. `sira4-tarayici`: 6 testten 5'i geçti.
- `hamile-tarama`, `tasma-denetimi --hizli`, `hikaye-tasma --hizli` ve `top-denetimi --hizli` (112/112): temiz.
- Duman testi: 28 adımdan 27'si geçti. Tek kırmızı adım, aşağıdaki kelime bütçesi aşımı.
- Önceden var olan hatalar v1.19.0'da da kırmızı (eski ağaçta yeniden koşuldu); bu dalla ilgisiz:
  - `mebra-117` "kutlama: gerçek veriden anlar"
  - `sira4` ve `sira4-tarayici` "P0-3: azaltılmış harekette küçük hâl"
  - kelime bütçesi: `yolculuk-15` Bugün 122/120 kelime (bugünün tarihine bağlı içerik)

## Onay bekleyen arayüz

Yeni ya da değişen ekranlar `docs/tasarim/onay/diyetisyen/` altında, iki temada (gece ve gün):

1. kurulum yaş notu
2. "Hedefin kilonu korumak" ekranı
3. hedef cetvelinin alt sınırı
4. kilo verme önerilmeyen plan ekranı
5. "Hızlı" tempo kilidi
6. hamilelik planı notu
7. İlerleme'deki doktor kartı
8. plato kartının yeni satırı ve maddeleri
9. sağlık sorusundaki "Zayıflama iğnesi" seçeneği
10. İlerleme > Beslenme: "Tabağın dengesi", protein kartındaki öğün çubukları, "Besin çeşitliliği" (`envanter/ilerleme-beslenme-*`)
11. İlerleme > Kilo: "Uyku ve tartı" (`envanter/ilerleme-kilo-*`)
12. Öğünler: ana öğün kartındaki tabak satırı (`envanter/ogunler-*`)
13. Doktor raporu: "Protein, öğün başına" ve "Beslenme kalitesi" bölümleri (`envanter/daha-rapor-*`, `envanter/rapor-a4-*`)
14. "Tabağın dengesi" kartında gerçek fotoğraflı tabak ve veri katmanı (`tabak-eksik-*`, `tabak-bos-*`, `envanter/ilerleme-beslenme-sonra-*`)

Koordinatör onayına kadar yayın yok.
