# Beden asistanı sohbeti — tasarım (7 Aralık, A; dal `beden/sohbet`)

Kullanıcı isteği (7 Aralık): "Beden asistanını eğitmek istiyorum, Claude sohbet ekranı gibi, telefondaki gibi olsun. Önden
eğitelim: hazır metinler, hazır cevaplar, senaryolara hazırlayalım; görünümü iyileştirelim." Koordinatör eki (aynı gün):
"kapsamı, senaryoyu nasıl çeşitlendirebilirsek çeşitlendirelim; bu internetsiz yapay zekâ hissini yaşatalım."

**"Eğitmek" burada:** hazır niyetler, anahtar kelimeler, cevap kalıpları ve senaryolar (kural tabanlı). Dil modeli, ağ
çağrısı, hesap ya da bulut yok. Her sayı mevcut motordan gelir (`bedenEkran.oner`, `olcuFarki`, `standartOner`,
`takvimBloklari`, `bedenTahmin.vucutTahmin`, beden tabloları); sohbet hiçbir sayıyı kendisi uydurmaz.

## 1. Görünüm (mobil sohbet dili, Kiloa renkleriyle)
Başka bir ürünün logosu, simgesi ya da varlığı kopyalanmaz; yalnız "mobil sohbet" düzeni alınır.

- **Kap:** tam boy alt sayfa (`sayfaAc`, `tam-boy bs-sayfa`). Başlık: 24 px top + "Kiloa Asistan" + altında rozet
  (§8); başlıkta iki küçük düğme: "Kartlar" (bugünkü kart ekranını açar) ve "Temizle" (onayla). Kapat, sürükle-kapat ve Android geri tuşu aynen.
- **Asistan mesajı:** balonsuz, sola dayalı düz metin; solda 28 px asistan topu (§10).
  Satır uzunluğu sayfa genişliği; yazı 16 px, satır aralığı 1,5.
- **Kullanıcı mesajı:** sağda, yuvarlak köşeli (20 px, sağ alt 6 px) dolgulu balon; gece `--yuzey-2`, gün beyaz kart.
  En çok %82 genişlik.
- **Mini kart (cevap içinde):** marka monogramı + marka adı + tür (küçük) + büyük beden + tek satır neden (ellipsis).
  Dokununca o marka ve türle bugünkü Beden asistanı kartı açılır (`bedenAsistaniAc({ tur, marka })`).
- **Eylem düğmeleri:** cevabın altında en çok 2 düğme (ör. "Göğsünü ölç", "Bu ürüne bak", "Beden takvimi"), 44 px.
- **Çipler:** yazı kutusunun hemen üstünde yatay kayan hazır soru satırı (kenar solmalı `.cip-sira`); her cevaptan sonra
  o cevabın takip çipleriyle yenilenir. Çip = düğme; dokununca metni gönderilir.
- **Yazı kutusu:** altta sabit; çok satırlı (en çok 4 satır büyür), "Kiloa Asistan'a sor…" (ek, ünlü uyumuyla addan üretilir); sağda 44 px yuvarlak gönder
  düğmesi (boşken soluk). Enter gönderir. Klavye açılınca kutu görünür kalır: `interactive-widget=resizes-content` ile
  sayfa küçülür, akış en alta kayar.
- **Düşünüyor / yazıyor:** cevaptan önce 600 ms "Kiloa Asistan düşünüyor…" (top düşünüyor durumunda, yazıda parıltı);
  sonra cevap kelime kelime belirir (toplam ≤ 900 ms), avatar top yazıyor durumunda (§10). `prefers-reduced-motion`'da
  düşünme 400 ms, akış yok: cevap hemen tam görünür, top durağan.
- **Sayı ve birim bölünmez:** cevap metninde tek yerde (`birimBag`) sayı ile cm/kg arasına bölünmez boşluk, aralık
  tiresinin iki yanına kelime birleştirici konur ("119,4–128,3 cm" satır sonunda bölünmez).
- **İki tema:** yalnız mevcut değişkenler (`--zemin`, `--yuzey-2`, `--metin`, `--metin-2`, `--vurgu-yazi`, `--ince`).
- **Erişilebilirlik:** mesaj listesi `role="log"` + `aria-live="polite"` (akış efekti ekran okuyucuya tam metni bir kez
  okutur: kelime aralıkları `aria-hidden`, tam metin görünmez etikette); çipler ve kartlar düğme; dokunma hedefleri ≥ 44 px;
  açılışta odak yazı kutusunda değil (klavye kendiliğinden açılmasın) başlıkta; gönderince odak kutuda kalır.

## 2. Giriş noktaları
- **Sağ alttaki top (ana giriş):** her ana sekmede alt menünün üstünde 52 px top (§10). "+" (Hızlı ekle) yerinde kalır.
- **Beden asistanının en üstü:** "Asistana sor" satırı (ub-giris kalıbı: simge + başlık + tek satır alt yazı).
- **Ölçüm > Bedenim kartı:** altta "Mağazadayım"ın yanında "Asistana sor" (ikili eylem).
- Kart ekranları kalır; sohbetten her mini kart ve "Kartlar" düğmesiyle bir dokunuşta açılır. Gerekçe: kart ekranı
  karşılaştırma ve tablo için hâlâ en hızlı yol; sohbet, yeni başlayanın "ne soracağını bilmediği" anlar için.

## 3. Anlama (saf, testli: `js/bedenSohbet.js`)
1. **Sadeleştirme:** Türkçe küçük harf; ı/i, ö/o, ü/u, ş/s, ç/c, ğ/g gevşek (hepsi düz harfe); kesme işareti silinir
   ("Zara'da" → "zarada"); "h&m" → "hm"; noktalama boşluk; ondalık virgül nokta.
2. **Varlıklar:** marka (tablolardaki adlar + takma adlar: "lcw", "lc waikiki", "hm", "h&m", "nayk"…; Türkçe ek ve tek
   harf yazım hatası toleransı), giysi türü (tişört, kazak, mont, kot, eşofman…), beden harfi (S…4XL, "M'yi", "XL'e"),
   W/L, beden numarası, cm (bölgesiyle: "göğsüm 92"), kg, his (dar/bol/tam), kalıp (dar/slim, normal/regular,
   rahat/oversize) ve kumaş (esnek/likra, esnemez/keten).
3. **Puanlama:** her niyetin ağırlıklı anahtar kelime listesi. Kelime kökü önek eşleşmesiyle (ek toleransı), 5+ harfli
   köklerde bir harf hata payı (ekleme, silme, değiştirme, yer değiştirme). Varlıklar puana katılır (iki marka + beden →
   marka çevirisi; cm → anlık ölçü; kg + "olursam" → kiloyla beden).
4. **Karar:** en yüksek puan ≥ 3 → o niyet. Yalnız varlık varsa (marka, tür, beden) → **takip sorusu**: önceki niyet
   bu varlıkla yeniden cevaplanır ("peki pantolonda?", "ya Nike'ta?"). Puan 2 → "Bunu mu demek istedin?" (en iyi iki
   aday çip olarak). Altı → anlaşılmadı.
5. **Bağlam belleği** (sohbetle saklanır): son marka, tür, beden, niyet; bekleyen netleştirme ("Üst mü pantolon mu?");
   her niyetin son kullanılan cevap kalıbı (aynısı art arda gelmez).

## 4. Doğallık
- Her niyete 3–5 cevap kalıbı; seçim günün saatine ve konuşma sırasına göre, son kullanılan atlanır.
- Kullanıcının adı kullanılmaz (gizlilik, çoğu profilde ad yok); "sen" dili; sade, profesyonel ton (§8); en çok 3 kısa cümle.
- Kişisel öneri çipleri (veriden): ölçü yoksa "Mezuram yok, bedenimi bul"; fark varsa "Neden standart büyük?"; arada
  kaldıysa "Hangisi rahat?"; favori marka "Zara'da bedenim ne?"; takvim varsa "Ne zaman küçülürüm?".
- Anlık ölçü: "92 cm göğsüm var, H&M'de ne giyerim?" kaydetmeden cevaplanır; "Ölçülerime kaydet" eylemi sunulur.

## 5. Senaryo ağacı (51 niyet)
Sütunlar: **tetikleyici** (örnek kelimeler; çip metni ilk sırada), **cevap** (özet), **veri** (işlev), **takip çipleri**.

### Sohbet
| Niyet | Tetikleyici | Cevap | Veri | Takip |
|---|---|---|---|---|
| karsilama | açılış, "baştan", "profilimde ne var" | Boy, kilo (hamilelikte kilo yok), kayıtlı ölçüler; ölçü yoksa Bedenimi bul | profil, `olculer`, `bulGirisiGerekli` | kişisel çipler |
| selam | merhaba, selam, günaydın, mrb | saate göre selam + "ne bakalım?" | saat | kişisel |
| tesekkur | teşekkürler, sağ ol, süper | rica + yeni öneri | — | kişisel |
| veda | görüşürüz, hoşça kal | kısa veda | — | — |
| kimsin | sen kimsin, adın ne | Kiloa'nın beden asistanı, ne yaptığı | — | Neler yapabilirsin? |
| yardim | ne yapabilirsin, yardım | yapabildikleri, 3 örnek | — | örnek çipler |
| yapayZeka | yapay zekâ mısın, robot musun, ChatGPT | dürüst: telefonda çalışan, hazır bilgilerle cevap veren asistan; internete veri göndermez | — | Verilerim nerede? |
| gizlilik | verilerim, gizli mi, gönderiyor musun | yalnız bu telefonda; temizleme yolu | — | Sohbeti temizle |
| alakasiz | hava, fıkra, futbol, şaka | kibar dönüş, konuya çağrı (şakaya tek satır espri) | — | kişisel |

### Beden
| Niyet | Tetikleyici | Cevap | Veri | Takip |
|---|---|---|---|---|
| genelBeden | "bedenim ne?", "kaç beden giyerim" | tür yoksa netleştirme ("Üst mü pantolon mu?"); varsa favori 3 marka kartı | `oner` | tür çipleri |
| markaBeden | "<marka> <tür> bedenim ne?" | beden + neden (aralık), tahminse notu | `oner` | Bir büyüğü?, Neden?, diğer tür |
| anlikOlcu | "92 cm göğsüm var, H&M'de?" | o ölçüyle beden (kaydetmeden) | `bedenOner` | Ölçülerime kaydet |
| markalar | hangi markalarda var | "8 markanın 7'sinde var; yalnız X'te yok" + kartlar | `oner` (tümü) | tür çipleri |
| markadaYok | "bu markada bedenim yok" | neden yok + 3 alternatif kart | `alternatifler` | — |
| arada | iki beden arasında, "M mi L mi" | oturan/rahat, kumaşa göre seçim | `oner().arada`, kumaş | Kumaş esnek |
| komsu | bir büyüğü, bir küçüğü, "XL alsam?" | o bedenin aralığı ve sana nasıl gelir | `araliklar` | — |
| markaCevir | "Zara M ise LCW'de ne?" | A'daki bedenin aralığı → B'deki karşılığı | `araliklar`, `bedenOner` | — |
| neden | neden XL, nasıl hesapladın, emin misin | açıklama + güven etkenleri | `oner` | Kartı aç |
| standartFark | standart, boy kiloya göre, normalde | `farkMetni` + neden farklı olabilir | `olcuFarki` | — |
| geriBildirim | "dar geldi", "bol geldi", "tam oldu" | kayda yazar; sonraki önerinin kaydığını söyler | geri bildirim kaydı, `oner` | — |
| tercih | "dar kalıp severim", "kumaş esnek" | tercihi kaydeder, yeni bedeni söyler | `kalipTur`, `kumasTur` | — |
| magaza | mağazadayım, kabindeyim | Mağazadayım ekranı | `magazaAc` | — |

### Ölçü
| Niyet | Tetikleyici | Cevap | Veri | Takip |
|---|---|---|---|---|
| olcme | nasıl ölçerim, göğüs nereden ölçülür | bölgenin iki adımı + "Ölç" | `TUM_BOLGELER.adimlar`, `OLCUM_GENEL` | bölge çipleri |
| tekBasina | tek başıma nasıl ölçerim | ayna, yere paralel, kitap yöntemi | `OLCUM_GENEL` | — |
| mezuraYok | mezuram yok | Bedenimi bul | `bulGirisiGerekli` | — |
| olculerDegisti | ölçülerim değişti mi, son ölçü ne zaman | son ölçü tarihi ve bir öncekine göre fark | `s.olcum` | — |

### Zaman ve kilo
| Niyet | Tetikleyici | Cevap | Veri | Takip |
|---|---|---|---|---|
| takvim | ne zaman küçülürüm, kaç cm kaldı | `kopruMetni` + tahmini tarih ya da gizli nedeni | `takvimBloklari` | Beden takvimi |
| simdiMiAlayim | şimdi mi alayım 2 ay sonra mı | `tavsiyeSeviyesi` eşikleriyle (≤ 4 hafta bekle, ≤ 6 hafta esnek/iade) | takvim | — |
| kiloIleBeden | "100 kiloda bedenim ne olur?" | boy-kilo tahminiyle (ANSUR) o kilodaki beden | `vucutTahmin`, `bedenOner` | — |
| kuculdumMu | bir beden küçüldüm mü | geçiş geçmişi; yoksa kalan cm | `bedenNsv`, takvim | — |

### Bilgi
| Niyet | Tetikleyici | Cevap | Veri |
|---|---|---|---|
| kalipBilgi | slim ne demek, oversize, regular | kalıbın anlamı + bedene etkisi | `NOT` |
| kumasBilgi | likra, keten, yün, pamuk | esneyip esnemediği, aradaysan hangisi | `NOT.elastan`, `NOT.jeanAcilma` |
| cekme | yıkamada çeker mi, çekme payı | pamuk/keten ilk yıkamada çekebilir; aradaysan büyüğü | — |
| numara | "EU 44 kaç?", "M kaç numara" | genel tablolardaki karşılığı ve cm | `tr-e-ust`, `tr-e-kumas`, `tr-e-takim`, `no` |
| wl | "W32 L ne demek?" | W bel, L iç bacak (inç) + tablodaki cm | `tr-e-jean`, `boylar` |
| usUk | US, UK beden | dürüst: tablo yok; harf ya da EU ile sor | — |

### Özel durumlar
| Niyet | Tetikleyici | Cevap |
|---|---|---|
| urun | internetten, sipariş, Trendyol | "Bu ürüne bak" akışı |
| hediye | hediye, eşime, babama | kendi ölçün işe yaramaz; onun cm'siyle sor ("göğsü 100 cm, Zara'da?") |
| cocuk | çocuk, oğlum, bebek | dürüst: çocuk tablosu yok |
| takim | düğün, damatlık, takım elbise | Türkiye genel takım tablosundan beden + terzi ipucu |
| spor | spor giyim, koşu, tayt | Nike ve Adidas kartları |
| mayo | mayo, bikini | dürüst: tablo yok; markanın tablosuna pantolon belinle bak |
| icCamasir | sütyen, iç çamaşırı, boxer | dürüst: tablo yok; sütyen için mağazada ölçtür |
| ayakkabi | ayakkabı numarası | dürüst: tablo yok; ayağı cm ölç, akşamüstü |
| hamile | hamileyim, emziriyorum (ya da profilde seçili) | "Hamilelikte vücut ölçüleri hızla değişir; tahmin yapmıyorum. Mezurayla ölçmek en doğrusu." Takvim, kiloyla beden, küçülme ve tahmin niyetleri hamilelikte bu cevaba döner; kilo dili yok |

### Uygulama
| Niyet | Tetikleyici | Cevap |
|---|---|---|
| tabloEkle | kendi tablomu ekle, marka ekle | "Kendi tablonu ekle" ekranı |
| favori | Zara'yı favorilere ekle / çıkar | favoriyi değiştirir |
| tahminKaldir | tahmini kaldır | onaylı düğme (`bulKaldir`) |
| temizle | sohbeti temizle, geçmişi sil | onaylı düğme |

### Karar dışı
| belirsiz | puan 2 | "Bunu mu demek istedin?" + 2 aday çip |
| anlasilmadi | puan < 2, varlık yok | tek kibar cümle + 3–4 kişisel çip |

## 6. Geçmiş ve gizlilik
- `s.beden.sohbet = { mesajlar, baglam }` (store → localStorage, küçük JSON). En çok **40 mesaj**; eskisi düşer.
- Başlıkta "Temizle" ve sohbette "sohbeti temizle" → onaylı siler (bağlam da).
- Ölçüler cevapta görünebilir; hiçbir şey ağa gitmez. Sohbet yedeğe (kullanıcının kendi dosyası) girer.

## 7. Kapılar
- `tests/beden-sohbet.test.mjs`: her niyete ≥ 3 yazım (hatalı, eksiz, kısaltmalı); takip soruları; cevap = motor;
  geçmiş sınırı; hamilelik; geri bildirim ve tercih kaydı.
- Anlama oranı: `tests/veri/beden-sohbet-sorular.json` (≥ 150 yapay soru, beklenen niyetle); hedef ≥ %90.
- `tools/mebra-cekim.mjs` (eski `beden-sohbet-cekim.mjs` yerine): 412 (ve 360) × gece/gün, demo → `docs/tasarim/onay/mebra/`.
- Taşma, K8 kelime bütçesi, hamile taraması.
- Onaya kadar yayın yok (push, etiket, APK yok).

## 8. Ad, ton ve rozet
- **Ad tek sabit:** `ASISTAN_ADI = 'Kiloa Asistan'` (`js/asistanTop.js`). Bütün metinler adı buradan alır; ekler
  (`adEki`: yönelme, bulunma, ayrılma) ünlü uyumuyla üretilir: "Kiloa Asistan'a", "Kiloa Asistan'da". Test başka adlarla
  (Terzi, Mezura, Ölçü, Makas) dener ve adın kodda sabit metin olarak yazılmadığını denetler. "Kiloa Asistan, ..." diye
  seslenilirse ad soru metninden ayıklanır; yalnız ad yazılırsa selam sayılır.
- **Rozet:** başlığın altında küçük yeşil nokta + "Cihazda çalışır · İnternetsiz".
- **Ton:** sade, profesyonel, "sen" dili. Şaka yok, ünlem yok (test: hiçbir cevapta "!" yok), "usta" dili yok, abartılı
  övgü yok. "Yapay zekâ mısın?" cevabı açık: dil modeli değil, telefonda çalışan kural tabanlı asistan.

## 9. Karşılama (sohbet boşken)
- Ortada 84 px büyük top; altında zamana göre selam: Günaydın (05–11), İyi günler (11–17), İyi akşamlar (17–22),
  İyi geceler; ilk açılışta "Hoş geldin" (`s.beden.sohbetIlk`). Altında: "Ben Kiloa Asistan. Bedenini ölçülerinden ve
  profilinden buluyorum; hiçbir bilgi telefonundan çıkmaz." (koordinatör cümlesi; "Merhaba" başlıktaki selamla
  yinelenmesin diye selam başlığa alındı).
- **4 öneri kartı, 2×2:** başlık + tek satır açıklama; kart düğmedir (≥ 44 px). Veriden sıralanır: ölçü yoksa "Bedenimi
  bul", favori marka "X'te bedenim ne?", arada kaldıysa "Hangisi rahat?", standartla fark varsa "Neden standart büyük?";
  boş kalan yerler sırayla: Nasıl ölçerim?, Ne zaman küçülürüm?, İnternetten alacağım, Hangi markalar?, Yapay zekâ mısın?
  Hamilelikte kilo ve takvim önerisi yok.
- İlk mesajla karşılama 260 ms'de solar ve kalkar (8 px yukarı + saydamlık); selam geçmişe yazılmaz.

## 10. Top (Kiloa Asistan'ın yüzü)
Özgün çizim; başka ürünlerin topu, adı ya da çizimi kopyalanmaz. Tek işaretleme (`topHtml`), boyut `--kt` ile (em).
- **Görünüş:** cam küre. İçte Kiloa vurgu degradesi (açık şeftali → mercan → mürdüm), dönebilen konik iç ışık (ortası
  radyal maskeli), üst solda parlama, altta iç gölge, dışta iki katmanlı hale (renk geçişi yalnız saydamlıkla). İçinde
  iki küçük beyaz göz. Bulanıklık süzgeci (blur, backdrop-filter) yok. İki temada aynı küre; gündüzde hale daha soluk.
- **Boyutlar:** başlık 24 px, mesaj avatarı 28 px, köşe 52 px (dokunma alanı 60 px), karşılama 84 px.
- **Yer:** ana sekmelerde sağ alt, alt menünün 14 px üstü (geniş ekranda sağ alt köşe, 24 px). Kurulum ekranlarında ve
  alt sayfa açıkken gizli (`body.kurulumda`, `body.kilitli`). Kaydırırken %78'e küçülür ve yarı saydamlaşır; kaydırma
  durunca 320 ms sonra geri gelir. Top görünürken sayfa sonuna 64 px boşluk eklenir: son kart topun üstüne kaydırılabilir.
- **İlk kullanım:** topun solunda bir kez "Bedenini sor" ipucu (`s.ipucu.asistanTop` bayrağı, küçük JSON); 6 sn sonra
  ya da kaydırınca/dokununca kapanır.

**Durum makinesi (süreler ms):**

| Durum | Ne olur | Süre |
|---|---|---|
| boşta | nefes (ölçek 1 → 1,03, ileri-geri) 4000; hale renk geçişi 9000; göz kırpma 22000'lik döngüde iki kez (≈ 10–12 sn arayla) | sürekli |
| basıldı | ölçek .94 | 90 |
| açılıyor | sohbet açılır; aynı top köşeden karşılamadaki büyük topun yerine büyüyerek uçar (FLIP, Web Animations, yalnız transform; eğri .2,.8,.2,1). Varışta sayfadaki top görünür olur, köşedeki sıfırlanır. Geçmiş varsa hedef başlıktaki top | 440 |
| karşılama | büyük top boşta durumunda (nefes, hale, kırpma) | — |
| düşünüyor | gözler yarım ay, iç ışık döner (1400/tur), hale nabız (1000); "Kiloa Asistan düşünüyor…" parıltılı; başlık topu eşlik eder | 600 |
| yazıyor | gözler sol aşağı bakar, top hafif zıplar (520, kelime sayısına göre 1–3 kez); metin bitince (son + 260) bir kez kırpar; başlık topu eşlik eder | ≤ 900 + 700 |
| kapanıyor | sayfadaki top (karşılama ya da başlık) gizlenir, köşedeki top oradan küçülerek yerine döner | 380 |

- **Hareket azaltılmış:** bütün animasyonlar kapalı, top durağan; dokununca sohbet doğrudan açılır (uçuş yok).
- **Başarım:** boşta animasyonlar yalnız transform/opacity; sekme görünmezken (`visibilitychange` → `html.sekme-gizli`)
  hepsi durur. Top modülü küçük ve hemen yüklenir (`js/asistanTop.js`); sohbet motoru ve ekranı dokununca tembel gelir.

## 11. Anlama oranı (7 Aralık)
Ana set %100 (188/188), kör set %97,9 (93/95), toplam %99,3. Kör setteki iki ıska: "genelde XL giyerim ama sen L
diyorsun" (geri bildirim yerine marka bedeni), "bebek bekliyorum beden değişir mi" (hamilelik yerine ölçü değişimi;
ikisi de güvenli cevap).
