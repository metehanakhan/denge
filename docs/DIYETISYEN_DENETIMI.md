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

## Güçlü bulunan yanlar

- Güvenlik sınırları tek yerden geliyor (`plan()`) ve her ekran aynı sayıyı gösteriyor.
- Öğrenme haftası ("1. hafta: sadece yaz") yeni başlayan için çok doğru bir başlangıç.
- Sıçrama kartı ("bir günde bu kadar yağ alınmaz"), dönüş kartı ("önceki 7 günlük emeğin duruyor") ve zor gün cevapları koç dilinde, suçlamıyor.
- Mebran kusma, müshil ve kriz ifadelerinde doğru davranıyor: teşekkür ediyor, yönlendiriyor ve 112'yi hatırlatıyor.
- Tuz yönetimi çok iyi: menüler sodyum sınırında, "az tuzlu pişir" önerileri ve takaslarla.
- Bakım modu ve mini toparlanma, kilo verme sonrası koruma için ileri düzeyde.

## Testler

- Yeni test dosyası: `tests/diyetisyen-denetim.test.mjs` (12 test).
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

Koordinatör onayına kadar yayın yok.
