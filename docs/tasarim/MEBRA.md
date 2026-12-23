# Mebra — uygulama asistanı (tasarım ve kurallar)

Kiloa'nın internetsiz asistanı. Ad ve top/sohbet tasarımı kullanıcı tarafından 7 Aralık'ta onaylandı; ilk sürüm 1.16.2
ile canlıya çıktı. Bu belge, kod ve onay görüntüleriyle birlikte tek kaynaktır. Yeni bir Mebra yeteneği eklerken önce
buraya bakılır, sonra buraya eklenir.

**Vizyon (kullanıcı, 7 Aralık):** Mebra bir "uygulama asistanı"dır; kullanıcı uygulamayı Mebra'dan yönetebilmelidir.
Yeni bir özellik tasarlanırken "Bu Mebra'dan da yapılabilir mi?" diye sorulur.

## 1. Temel ilkeler

- **İnternetsiz ve kural tabanlı.** Dil modeli, ağ çağrısı, hesap ya da bulut yoktur. Mebra'yı "eğitmek" demek
  niyetler, anahtar kelimeler, cevap kalıpları ve senaryolar eklemek demektir (`js/mebra.js`).
- **Sayı uydurmaz.** Her sayı uygulamanın mevcut hesaplarından gelir (`calc.js`, gün kayıtları, tarif hesapları).
  Tarifi yoksa tarif yazmaz: "Maalesef lazanya tarifi bizde yok" der ve en yakın üç tarifi gösterir (§5).
- **Koç dili.** Yeni başlayan biri için sade, suçlamayan ve tek adım öneren cümleler kurar. Aynı cümle art arda
  gelmez (`X.sec`, her niyetin 2–3 kalıbı vardır).
- **Güvenlik sınırları.** Kalori tabanı (E 1500 / K 1200) ve açık sınırları gevşetilmez. Yarının menüsü toplamı
  hiçbir koşulda 1200 kcal'in altına inmez (`MENU_TABAN`). Hamilelik ve emzirmede kayıt modu cümleleri kullanılır.
  Kriz sözcüklerinde (`kriz` niyeti) yumuşak bir dille 112 ve güvenilen birine ulaşma önerilir, koçluk yapılmaz.
- **Kendiliğinden yazmaz.** Yazarak kayıtta ("2 yumurta 1 simit yedim") önce onay kartı çıkar; kullanıcı "Ekle"ye
  dokunmadan hiçbir şey kaydedilmez.

## 2. Top (ana sayfa)

- Sağ altta, alt menünün üstünde durur. Ortadaki + düğmesi kayıt için yerinde kalır.
- **Açılış:** top rastgele bir yoldan kartları dolaşır ve köşeye yerleşir. Hareket azaltılmışsa doğrudan köşededir.
- **Boştayken:** 2–5 saniyede bir rastgele hareket yapar (dön, zıpla, takla, yuvarlan, sekiz, gezinti…). Aynı hareket
  üst üste gelmez. Kullanıcı hareketin çok ve rastgele olmasını istedi.
- **1.18 hareket (ONAY BEKLİYOR):** havuz 27 hareket (`js/mebraHareket.js` `HAREKETLER`): eskilere ek olarak saklanıp
  bakma, kartlardan sekme, uzanma, jöle, merak, bakınma, uyuklama (yalnız 23–06), esneme, heyecan, sarmal, yaprak,
  kalp atışı, göz devirme; nadir sürprizler hapşırık, dans, ışınlanma. Seçim ağırlıklı rastgele.
  - **Saat ve gün:** sabah enerjik (2–4 sn), gece uykulu (yarı inik göz kapakları, ağır süzülme); su hedefi tamam ve
    kayıt varsa neşeli; 2 gündür öğün yoksa meraklı bakış (`data-ruh`). Veri yalnız okunur.
  - **Dokunuş:** tek dokunuş ve klavye sohbeti açar. Uzun basış (≥ 450 ms) gıdıklanma. Sürüklenir, bırakınca
    parmağın hızıyla yaylı dönüşle köşesine oturur. Gıdıklanma ya da sürüklemeden sonraki 1,5 sn'de dokunuş sohbet
    açmaz; üç hızlı dokunuşta başı döner.
  - **Olaylar:** su → yudum, öğün → tadına bakma, tartı → onay sekmesi, su hedefi → kısa sevinç (`store.dinle` farkı;
    sohbet açıkken yok).
  - **Başlıkta:** cevabın `tepki`si ve niyetine göre gülen, yumuşak (ciddi konu, gövde kıpırdamaz), şaşkın
    (anlaşılmayan), utangaç (teşekkür, iltifat) yüz (`data-ifade`).
  - Hareket azaltılmışsa bunların hiçbiri yok; top durağan.
- **Top kaybolmaz (119/apk-hareket):** her hareket zinciri bir kuşak taşır. Sohbet, top gezinirken ya da yayla
  dönerken açılırsa (Bugün şeridi, "sor" düğmeleri) eski zincir kesilir ve topu geri çekemez. Animasyonun bitişi olaya
  ve zaman aşımına (süre + 1,5 sn) bağlıdır. Bekçi (`bekci()`) 3 sn'de bir, ekran boyu, dönüş, görünürlük ve uygulamaya
  dönüşte çalışır:
  - topu DOM'a geri ekler;
  - geçici durumda takılan topu köşeye döndürür (gezinti 12 sn, dönüş 5 sn, tur 20 sn);
  - sürüklerken 8 sn parmak olayı gelmezse topu bırakılmış sayar;
  - köşedeki topu güncel köşeye ve görünür alana koyar;
  - kapanışı yarıda kalan sohbetten topu toparlar.

  Telefonun hareket ayarı uygulama açıkken değişirse top köşede durağan kalır. Denetim: `node tools/top-denetimi.mjs`;
  tablo `docs/tasarim/onay/119-apk-hareket/DENETIM.md`.
- **İpucu balonu kaldırıldı (22 Aralık, kullanıcı isteği):** Mebran kendiliğinden konuşmaz; bilgiyi karttaki düğmeye
  dokununca anlatır (`MEBRAN_ANLAT.md`). Kutlama anında top yine sessizce takla atar (`mebraTop.kutlamaHareketi`).
  Eski `s.mebra.ipucu` ve `s.mebra.ipucuKapali` veride durabilir, okunmaz.
- Kaynak: `js/mebraTop.js`.

### 2.1 Hızlı girişler (118/tema, ONAY BEKLİYOR)

- **Bugün şeridi:** selamın hemen altında küre + ad + tek kısa cümle (en çok 3 kelime) + tek hazır soru
  (`bugun.js mebranOnerisi`). Kayıt yokken "Henüz kayıt yok", sabah "Kahvaltını yazalım mı?". İlk hafta ve kayıt
  modunda kalori dili yok; gece öğün önerilmez. Küreye dokununca sohbet açılır.
- **Sekmeler:** Öğünler'de "Ne yesem?" kartında "<Ad>'a sor" (saate göre öğün sorusu), Ölçüm'de manken kartının altında
  "Nasıl ölçerim?" / "Ne zaman küçülürüm?", İlerleme'nin her alt sekmesinin başında o sekmeye uygun tek soru.
- **Ayarlar > Asistan:** Konuş, günün özeti (`ozetKapali`), yemek tercihlerim (gör /
  unut, `mebraTarif.tercihUnut`), hareket durumu (telefonun ayarı; uygulama içi anahtar yok). Ayarlarda arama sonuç
  vermezse yazılan soru asistana gider.
- Hepsi `js/mebranGiris.js` belge dinleyicisiyle `mebraEkran.mebraAc({ soru })` çağırır; top ve sohbet ekranı aynı.

## 3. Sohbet ekranı

- Topun içinden dairesel açılır (`clip-path`). Top başlığa uçar; tek top başlıkta, adın solunda durur. Mesajların
  yanında top yoktur ("tekrara düşmeye gerek yok").
- **Karşılama:** saate göre selam, altında kısa durum cümlesi ve en çok dört öneri. Sabah dünün, akşam bugünün kısa
  özeti gösterilir. "Özetleri kapat" ile kapanır (`s.mebra.ozetKapali`).
- **Düşünme:** dörtlü, kıvılcım, dalga ve sonsuz animasyonlarından biri rastgele seçilir. Altında adım izi yazar
  ("Tarif kitabını açtım", "Toplamı 1.800 kcal tuttum"). Cevap bitince işaret küçük yıldıza oturur. Blok
  "x sn düşündü" diye katlanır. Cevaplarda isim yazmaz; "Düşünüyor" yeterlidir.
- **Cevap:** kelime kelime, bulanıktan netleşerek akar. Hareket azaltılmışsa cevap hemen tam görünür.
- **Çipler:** yazı kutusunun üstünde yatay kayar. Kaydırma çubuğu yoktur, kenarlar solar.
- **Geçmiş:** `s.mebra.sohbet` alanında en çok 40 mesaj tutulur (küçük JSON). "Sohbeti temizle" onay ister.
- Metinler `textContent` ile basılır; satır içi stil kullanılmaz.
- Kaynak: `js/mebraEkran.js`.

### 3a. Canlı sohbet (1.18, dal `118/ekran`, ONAY BEKLİYOR)

Kaynak: arayüz `js/mebraEkran.js`, saf işlevler `js/mebraCanli.js`, menü/uzun basma/arama vurgusu/sesli okuma
`js/mebraEtkilesim.js`. Testler: `tests/mebra-ekran.test.mjs`. Yalnız `transform` ve `opacity` canlanır; bulanıklık
yalnız geçişte, bitince kalkar. Hareket azaltılmışsa her şey hemen ve durağan görünür.

- **Düşünme işaretleri (9):** eski dördüne yörünge noktaları, nabız halkası, mini top zıplaması, parıltı (üç küçük
  yıldız) ve ızgara dalgası eklendi. Art arda aynısı gelmez (`isaretSec`). "Düşünüyor" yazısı yarı yarıya ışıltıyla ya
  da harf harf parıltıyla gelir. Adım izi satırları sırayla bulanıktan netleşir; katlı blok açılınca da aynısı olur.
- **Sesle sor:** yazı kutusunda mikrofon. `js/ses.js` kullanılır: APK'da Capacitor eklentisi, tarayıcıda Web Speech API
  (tr-TR). İkisi de yoksa düğme görünmez. Dinlerken düğmeden iki halka yayılır ve başlıkta "Dinliyor…" yazar.
  Tanınan soru kutu boşsa hemen gönderilir. APK'da Türkçe çevrimdışı paket yoksa başlıkta "İnternet gerekebilir" yazar.
- **Sesli okuma:** başlıktaki "Sohbet seçenekleri" (⋯) menüsünde "Cevapları sesli oku" anahtarı vardır
  (`s.mebra.sesli`). Yalnız cihazdaki Türkçe ses kullanılır (`localService`). İnternet isteyen ses seçilmez; ses yoksa
  anahtar da görünmez. Kriz ve ciddi konular kendiliğinden okunmaz.
- **Başlık menüsü:** çöp kutusunun yerinde ⋯ vardır. İçinde "Sohbette ara" (geçmiş varsa), "Cevapları sesli oku"
  (ses varsa) ve "Sohbeti temizle" bulunur.
- **Cevap altı:** kopyala, beğen, beğenme, başka türlü söyle ve ⋯ (Diğer). Uzun basma (dokunmatik, 450 ms) ve sağ tık
  aynı menüyü açar: Kopyala, Paylaş (Web Share varsa), Sesli oku (ses varsa), Başka türlü söyle. Kullanıcı balonunda
  yalnız Kopyala ve Paylaş bulunur.
  - Beğenince düğmeden renkli noktalar saçılır ve tek cümlelik bir tepki gelir ("Bunu duymak güzel."). Tepki art arda
    aynı olmaz.
  - Beğenmeyince "Nasıl daha iyi olurdu?" sorusu ve üç seçenek çıkar. "Daha kısa anlat" yalnız ilk cümleyi bırakır
    (çok kısaysa ilk ikisini); yeni söz ya da sayı eklemez. "Başka türlü söyle" ve "Yanlış anladın" da vardır; sonuncusu
    soruyu düzeltmek için yazı kutusuna koyar. Seçim mesajda `gn` olarak saklanır.
  - "Başka türlü söyle", oturumda görülmemiş bir kalıp arar (en çok üç deneme).
- **Akıllı çipler:** çipler saate göre sıralanır: sabah kahvaltı, öğlen öğle, akşam yemek ve özet, gece özet. Günün
  eksikleri de hesaba katılır: su saate göre geride kaldıysa su çipi, kayıt yoksa "Bugün ne yapayım?" öne geçer. Son
  konu da öne alınır. Gösterilip dokunulmayan çipler geri düşer (`s.mebra.cip`, yeni günde yarıya iner). Cevap
  bekleyen seçeneklerin (ruh hâli, mekân sorusu) sırası değişmez.
- **Yazarken öneriler:** bütün niyetlerin örnek soruları (`ORNEKLER` + `ORNEK` + 1.16–1.17 yetenekleri, yaklaşık 100
  cümle) kullanılır. Önek eşleşmesi önde gelir.
- **Akış:** kart girişleri bulanıktan netleşir ve hafif yayla oturur (kademe 30 ms). Gönderilen balon yazı kutusundan
  yükselir; sabit konumlu bir kopya uçar, kaydırma alanı büyümez. Kullanıcı yukarı kaydırdıysa akan cevap onu aşağı
  çekmez. Bu durumda "En alta in" düğmesi çıkar; yeni mesaj gelirse düğmede nokta belirir.
- **Sohbette ara:** başlığın altında bir arama çubuğu açılır. Türkçe harfler gevşek eşleşir ("seker" → "şeker").
  Eşleşen kelimeler işaretlenir, öbür mesajlar solar. Arama en yeni sonuçtan başlar; oklarla ve Enter ile gezilir, Esc
  ile kapanır.
- **Karşılama kartları:** küçük dört önerinin yerinde günün durumuna göre 3–4 büyük kart vardır. Kalan kalori halkası
  ve su bardakları da bu kartlardandır; ötekiler kahvaltı, akşam yemeği, günün özeti, mini ders, dışarıda ve
  karşılamanın eski önerileridir. İlk kart geniştir; en önemli iki karttan biri rastgele seçilir. Kalanlar her açılışta
  karışır. Kayıt modunda kalori kartı çıkmaz.
- **Akıcılık:** sohbet geçmişi sessiz kaydedilir; arkadaki sayfa her soruda yeniden çizilmez (`store.sessiz`).
  Motor açılıştan sonra boşta bir kez ısıtılır. Ölçüm: `node tools/mebra-akicilik.mjs`.

## 4. Kartlar (cevap içinde, etkileşimli)

Kartlar `js/mebraKart.js` içindedir. Cevap nesnesindeki `w.tip` alanı hangi kartın çizileceğini seçer.

| Kart | Ne yapar |
|---|---|
| `tarif` | Fotoğraflı öneri listesi (küçük foto `img/yemek/k/`). "Akşama ekle" ile öğüne yazar. |
| `tarifDetay` | Malzemeler (dokununca işaretlenir) ve hazırlanış; süreli adımlarda zamanlayıcı; adım adım pişirme. |
| `ozet` | Günün ya da haftanın özeti, alışkanlıklar, tercih listesi. |
| `yazKayit` | Yazarak kayıt onayı: kalemler, gramlar, toplam; "Ekle" ve "Düzelt". |
| `alisveris` | Market reyonlarına göre alışveriş listesi; dokununca üstü çizilir; "Paylaş". |
| `su` | Bardaklar; dokununca su eklenir. |
| `tarti` | Kilo eğrisi; dokununca o günün değeri. |
| `kalori`, `bilgi`, `zafer` | Kalan kalori, kavram açıklaması, kutlama. |
| `disarida` (1.17) | Mekânın 3–4 hafif seçimi, en hafiften: kcal, protein, porsiyon ipucu, "Sığar / Biraz aşar / Fazla gelir" rozeti. Dokununca `yazKayit` onay kartı gelir. |
| `ders` (1.17) | Mini dersin başlığı ve "Ders n / 15". "Devamı" kalan cümleleri ve "Bugün dene" satırını açar; açık kalır. |
| `oyun` (1.18) | Oyun sorusu: başlık, "Soru n / 5", ilerleme noktaları (doğru, yarım, yanlış, sıradaki), önceki cevabın geri bildirimi, soru ve 2 ya da 4 seçenek düğmesi. Düğme cevabı sohbete yazar. Tur sonunda skor sayarak büyür, en iyi skor ve yeni rekor yazılır. |
| `meydan` (1.18) | 7 günlük meydan okuma: 7 gün topu (tamam dolu, bugün kesikli), bugünkü ölçü; teklifte "Kabul et". İlerleme yalnız gün kayıtlarından okunur, başka ekranda yazılınca kart yenilenir. Bitince kutlama ışığıyla bir kez kutlanır. |
| `nefes` (1.18) | Kutu nefesi (4-4-4-4, 4 tur, yaklaşık 1 dakika): büyüyüp küçülen daire, faz adı, saniye sayacı, Başlat / Durdur. Hareket azaltılmışsa daire durur, yalnız metin sayaç. Mola modunda 5 dakikalık zamanlayıcı ve "Yürüyüşü kaydet (5 dk)". |

"Neden?" çipi (1.17): öneri veren cevabın altında küçük bir düğmedir. Yalnız cevabı üreten fonksiyon gerekçe kaydı
(`neden`) bıraktıysa çıkar. Dokununca "Neden?" sorulur ve gerekçe o kayıttan yazılır. Bir kez açılır.

Eylem düğmeleri (`git`, `ogunEkle`, `suEkle`, `olcu`, `yedek`, `hatirlatma`…) ilgili ekranı açar.

## 5. Yetenekler (1.16.2'de 13 madde, 1.17'de 16)

1. **Sohbet ve kişilik:** selam, moral, sıkıldım, şaka, kimsin ve gizlilik gibi gündelik niyetler. Toplam 88 niyet
   vardır (`NIYETLER`; 1.17'de dışarıda, gerekçe ve ders niyetleriyle 83'ten 88'e çıktı).
2. **Rehber:** uygulamanın her bölümünü anlatır (fotoğraf, hatırlatma, yedek, tartı, öğün, su, hareket, beden).
3. **Kavramlar:** kalori, kalori açığı, TDEE, BMR, taban, makro, sodyum ve su tutma sade dille açıklanır.
4. **Gün durumu:** kalan kalori, su, öğünler, protein ve "Bugün ne yapayım?" (sıralı adımlar).
5. **Kilo:** eğilim, haftalık ortalama, durgunluk ve hedef tarihi.
6. **Tarifler (219):** öneri, tür ("salata öner"), tarif detayı ve "Başka öner". Tarif yoksa önce en yakın üç tarif
   gösterilir. Kullanıcı beğenmezse dürüst ve sıcak bir "yok" gelir; yemeğin adı cümlede geçer, uydurma tarif yazılmaz.
7. **Yazarak kayıt:** "2 yumurta 1 simit yedim" → onay kartı → öğüne yazılır.
8. **Özetler:** "Bugün nasıldı?", "Haftam nasıl geçti?" ve karşılamadaki sabah/akşam özeti.
9. **Alışkanlık keşfi:** en az 14 günlük veriyle hafta sonu, su, geç yemek ve kahvaltı örüntüleri. Az veride sessiz
   kalır.
10. **Tercih hafızası:** "Bunu sevmem" önerilerden çıkarır, "Beğendim" öne alır; "Tercihlerimi unut" ile silinir.
    1.16.3'ten beri `s.mebra.tercih` alanındadır; yedeğe, IndexedDB aynasına ve "Tüm verileri sil"e girer. 1.16.2'nin
    ayrı anahtarı (`kiloa-mebra-tercih`) ilk okumada bir kez taşınır ve silinir.
11. **Malzemeyle tarif:** "Elimde tavuk, brokoli, yoğurt var" → en çok malzemesi elde olan tarifler ve eksikler.
12. **Yarının menüsü:** yarının hedefine (±%10) uyan kahvaltı, öğle, ara öğün ve akşam. Kurallar (1.16.3):
    - Öğün payları kabaca kahvaltı %25, öğle %35, akşam %30; kalanı ara öğündür.
    - Kahvaltı en çok hedefin %30'u (≤ 550 kcal); öğle ve akşam en çok %40'ı (≤ 700 kcal). Örneğin 639 kcal mıhlama
      kahvaltı olmaz.
    - Ara öğün yalnız ara öğün tariflerinden seçilir (yoğurt, kefir, meyve, leblebi…); ana yemek ara öğün olmaz.
      Bir ara öğün olağandır, iki ara öğün yalnız büyük hedefte çıkar.
    - Büyük hedefte ana yemek büyütülmez; öğle ve akşamın yanına çorba ya da salata eklenir.
    - Sıra: kahvaltı, (ara öğün), öğle, ara öğün, akşam. Metinde aynı öğündekiler birlikte yazılır.
    - Toplam asla 1200 kcal'in altına inmez.
13. **Alışveriş listesi:** son menünün ya da tarifin malzemeleri, market reyonlarına göre birleştirilmiş olarak.
14. **Dışarıda yemek (1.17, ONAY BEKLİYOR):** "Kebapçıdayım", "Dışarıdayım", "Fast food yiyeceğim". Mekânlar
    kebapçı, pideci/lahmacun, esnaf lokantası, fast food, balıkçı, kafe/pastane ve dönercidir (`js/mebraDisarida.js`).
    - Her mekânda 3–4 seçim en hafiften sıralanır. Kalori ve protein `foods.js`'teki porsiyon gramından hesaplanır.
    - Kalan kaloriye göre rozet: sığar, biraz aşar (en çok 250 kcal fazla), fazla gelir.
    - Mekân söylenmezse yedi çiple sorulur; sorudan sonra tek kelime ("balık") yeter.
    - Seçime dokununca onay kartı gelir, kendiliğinden yazılmaz. Kalori ve tarif soruları ("Adana kebap kaç kalori")
      buraya gelmez.
    - Kayıt modunda kalan ve rozet yoktur.
15. **"Neden?" (1.17, ONAY BEKLİYOR):** tarif önerisi, yarının menüsü, "Bugün ne yapayım?", bugünün kalan kalorisi
    ve dışarıda yemek cevabı bir gerekçe kaydı bırakır (`neden: { tur, … }`). Bu kayıtta yalnız cevabın kullandığı
    sayılar vardır.
    - Gerekçe `nedenCumleleri()` ile bu kayıttan yazılır; yeni hesap yapılmaz.
    - Öneriden hemen sonra yazılan "neden?" de aynı gerekçeyi verir. Gerekçe yoksa (selam, kavram, dünkü kalan,
      kayıt modunda kalan) çip çıkmaz ve "neden?" beden motorunun niyetine gider.
    - Kayıt modunda kalori sınırı ve taban cümleleri yazılmaz.
16. **Mini dersler (1.17, ONAY BEKLİYOR):** `js/dersler.js`'teki 15 ders sohbetten açılır (`js/mebraDers.js`).
    - Tetikleyiciler: "Bana bir şey öğret", "Bugünün dersi", "Mini ders", "Sıradaki ders", "Tuz dersi". Bir dersin
      ardından "başka" sıradaki dersi getirir.
    - Mesajda dersin ilk cümlesi özet olarak yazılır. Kartta "Devamı" kalan cümleleri ve "Bugün dene"yi açar; dersin
      hemen ardından yazılan "devamı" da aynısını yapar.
    - Ders olmayan kavramlar ("kalori açığı dersi") kavram cevabına bağlanır. "Matematik dersi" ve "dersim var"
      yakalanmaz.
    - Sıradaki ders, Planım'ın sırasında (`GUN_SIRASI`) görülmemiş ilk derstir. Hepsi görüldüyse en eski görülen
      gelir. Bugünün dersi program günüyle Planım'daki günün dersiyle aynıdır.
    - Kayıt modunda `dersler({ kayit: true })` nötr metinleri kullanılır.

17. **Oyunlar ve alıştırmalar (1.18, dal `118/oyun`, ONAY BEKLİYOR):** mantık `js/mebraOyun.js` (saf, testli).
    - Kalori tahmini ("oyun oynayalım", "kalori oyunu"): iki yemekten hangisinin bir porsiyonu daha kalorili. 5 soru,
      kolaydan zora (oran farkı küçülür); en iyi skor 4 ve üstüyse tur ortadan başlar. Sayılar foods.js'ten.
    - Doğru mu yanlış mı ("mit testi"): 43 ifade; her birinin kısa açıklaması ve gerçek kurum kaynağı (WHO, EFSA, NIH,
      CDC, FAO, TÜBER…). Kayıt modunda kilo vermeyle ilgili ifadeler sorulmaz.
    - Porsiyon tahmini: "1 kase pilav kaç gram?"; 4 seçenek, yakınlığa göre 3/2/1/0 puan; gramlar foods.js porsiyonu.
    - Sorular tekrar etmez (`s.mebra.oyun.gorulen`); tur ortasında yazılan "1", "A" ya da seçenek adı da cevap sayılır.
    - Meydan okumalar ("meydan okuma"): 7 gün su (8 bardak), her ana öğünde sebze, 8000 adım, 20 dk yürüyüş, 2 öğün
      yazma, kalori. Olumlu dil, yasaklayıcı hedef yok. Kayıt modunda kalori meydan okuması önerilmez.
    - Rehberli nefes ("stresliyim, nefes", "nefes egzersizi"): kutu nefesi kartı; "nefes darlığı" gibi tıbbi sözler
      yakalanmaz. "5 dakikalık yürüyüş molası": zamanlayıcı kartı.
    - Günün sorusu: karşılamada günde bir kez çip; çözülünce o gün çıkmaz.

## 6. Fotoğraflar ve internetsiz kullanım

- Öneri kartları küçük fotoğrafı (`img/yemek/k/<id>.webp`), tarif kartı kapağı (`img/yemek/<id>.webp`) kullanır.
  Fotoğrafı olmayan tarif temsilî benzer yemeğin fotoğrafını alır (`TEMSILI`, `HAFIF_TERS`).
- 1.16.3'ten beri yemek fotoğrafları kalıcı önbellektedir (`kiloa-yemek-1`, `js/yemekOnbellek.js`) ve sürüm
  güncellemesinde silinmez. Mebra ilk açıldığında tarif kartlarının küçük fotoğrafları boşta, dörder dörder iner
  (yaklaşık 300 dosya, 6 MB). Veri tasarrufu açıksa ya da bağlantı 2G/3G ise indirme yapılmaz.

## 7. Saklanan veriler (`s.mebra`)

| Alan | Ne |
|---|---|
| `sohbet` | Son 40 mesaj |
| `ipucu`, `ipucuKapali` | Eski ipucu balonu (22 Aralık'ta kaldırıldı); okunmaz |
| `ozetKapali` | Karşılama özetleri kapalı mı |
| `tercih` | `{ sev: [], sevme: [] }`; tarif anahtarları, her biri en çok 40 |
| `ilk` | İlk karşılamanın günü (ilk kez açılışta tanışma cümlesi) |
| `hedefKiyafet` | 1.17: `{ tur, beden, marka, tablo, tarih }` (hedef kıyafet; §10) |
| `kutlanan` | 1.17: `{ [an]: { m: gün, t: gün } }`; kutlama anı Mebra'da (m) ve topta (t) bir kez (en çok 80 an) |
| `sesli` | 1.18: cevaplar sesli okunsun mu (yalnız cihazdaki Türkçe ses) |
| `cip` | 1.18: çip sayacı `{ [anahtar]: { g: gösterim, t: dokunma, z: gün } }`, en çok 40 anahtar |

Ruh hâli `s.mebra` altında değil, günün kaydındadır: `gunler[a].ruh = { d: 'harika'|'iyi'|'idare'|'yorgun'|'keyifsiz', saat }`
(seriyi ve kayıt gününü etkilemez).
| `ders` (1.17) | Görülen mini derslerin numaraları, en son görülen sonda; en çok 15 sayı |
| `anlasilmayan` (1.18) | Anlaşılmayan son cümleler, sadeleştirilmiş (küçük harf, Türkçe harfsiz, ad çıkarılmış), en çok 30, en çok 80 karakter; dışarı gitmez. "Mebran'a öğret" gösterir, "Anlamadıklarını sil" boşaltır. Kriz cümleleri girmez |
| `uzunluk` (1.18) | `'kisa'` \| `'normal'`; "kısa anlat" / "daha detaylı anlat". Kısa modda cevap ilk cümlesi (kartlar aynı; kriz, yeme sinyali, sağlık, hamilelik, taban, fıkra, bilmece, nefes bütün) |

| `oyun` (1.18) | `{ aktif, enIyi, oynanan, son, gorulen, gun, gunGorulen }`; türe göre en iyi skor ve oynanma sayısı, görülen soru anahtarları (türde en çok 40, mitte 50), süren tur, günün sorusu |
| `meydan` (1.18) | `{ aktif: { id, bas }, teklif, biten: [] }`; ilerleme kayıtlardan okunur, burada yalnız başlangıç günü |

Sohbet bağlamında (`sohbet.baglam`) ayrıca son önerinin gerekçe kaydı (`neden`) ve son dersin numarası (`ders`)
tutulur. Mesajlar da kendi gerekçesini (`neden`), "Neden?" açıldı mı (`nedenAcik`), dışarıda seçimi (`w.secilen`) ve
ders kartı açık mı (`w.acik`) bilgisini taşır.

Hepsi uygulama verisinin içindedir; yedekle birlikte gider ve geri gelir. Büyük veri tutulmaz.

## 8. Dosyalar ve testler

- Motor: `js/mebra.js` (niyetler, cevaplar, bağlam). Tarif: `js/mebraTarif.js`. Menü, malzeme ve alışveriş:
  `js/mebraMenu.js`. Dışarıda yemek: `js/mebraDisarida.js`. Mini dersler: `js/mebraDers.js` (metinler
  `js/dersler.js`'ten). Arayüz: `js/mebraEkran.js`, `js/mebraKart.js`, `js/mebraTop.js`. Ad: `js/asistanAd.js`.
- Testler: `tests/mebra.test.mjs`, `tests/mebra-eylem.test.mjs` (118 eylemler), `tests/mebra-menu.test.mjs`, `tests/mebra-yemek.test.mjs` (1.17: dışarıda,
  "Neden?", mini dersler), `tests/yemek-onbellek.test.mjs`, `tests/mebra-oyun.test.mjs` (1.18: oyunlar, meydan
  okuma, nefes, günün sorusu). Oyun mantığı: `js/mebraOyun.js`.
- Onay görüntüleri: `docs/tasarim/onay/mebra/<ekran>-<412|360>-<gece|gun>.png`. Bunlar
  `node tools/mebra-cekim.mjs [ekran…] [--tema gece|gun] [--genislik 360|412]` ile üretilir; araç taşmayı da denetler.
- Kapılar: `tools/tasma-denetimi.mjs` Mebra sohbetini `[data-mb-soru]` / `[data-mb-gonder]` seçicileriyle sınar.

## 9. Sıradaki dalga (1.17)

Dışarıda yemek modu, "Neden?" düğmesi ve mini dersler `117/yemek` dalında yapıldı (§5, madde 14–16); onay bekliyor.
Sırada: mağaza modu, hedef kıyafet, kutlama anları ve ruh hâli kaydı.
Yeni arayüzler tasarım onayı kuralına uyar: iki temada görüntü `docs/tasarim/onay/` altına konur, KOORDINATOR_NOTLARI'na
"ONAY BEKLİYOR" notu yazılır ve onay gelmeden yayın yapılmaz.

## 10. 1.17 beden ve anlar (dal `117/beden`, ONAY BEKLİYOR)

Kod: mağaza modu `js/bedenSohbet.js` (`magaza` niyeti); hedef kıyafet, kutlama ve ruh hâli `js/mebraAnlar.js` (saf; mebra.js
yalnız bağlar). Testler: `tests/mebra-117.test.mjs`.

1. **Mağaza modu.** "Mağazadayım", "şu an LCW'deyim", "Zara'da hangi bedeni alayım": marka ("-deyim/-dayım" eki dahil) ve
   tür anlaşılır; o markadaki beden `oner` ile mini kartta, standarttan farklıysa `olcuFarki` cümlesi. Marka yoksa favori
   markalar. Ölçü yoksa beden söylenmez, eksik ölçünün düğmesi gelir ("Göğüs ölç"). "Mağaza modunu aç" mevcut Mağazadayım
   ekranını açar. "Peki pantolonda?" aynı markada türü değiştirir.
2. **Hedef kıyafet.** "Hedefim M beden gömlek", "34 beden pantolona girmek istiyorum", "H&M'de L beden gömleğe girmek
   istiyorum" → `s.mebra.hedefKiyafet`. Tablo: söylenen marka, yoksa favoriler, sonra genel tablolar (bedeni içeren ilk).
   Her birincil ölçü için şimdiki değer, hedef bedenin aralığı (`beden.araliklar`) ve kalan cm; ilerleme kartı
   (`hedefKiyafet`): ilk ölçüden hedef aralığın üst sınırına. "Hedef kıyafetim ne durumda?", "Hedef kıyafetimi kaldır".
   Kayıt modunda hedef konmaz, nazikçe ertelenir. Kilo hedefi ("hedef kilom 80") karışmaz.
3. **Kutlama anları.** Gerçek veriden: hedef kıyafete ulaşma, trend kaybı (ilk 1 kg, her 5 kg; `calc.trend`), 30/7 gün
   seri, son 7 günde kazanılan rozet, haftalık tartı ortalamasının ≥ 0,2 kg düşmesi, 7 gün üst üste su ya da protein.
   Kimlikler rozetlerle aynıdır (aynı an iki kez kutlanmaz); büyük an küçükleri kapatır (−10 kg kutlanınca −5 ve ilk kg
   gelmez). Mebra açılınca karşılamada zafer kartı (başlık anın adı, kısa ışık; hareket azaltılmışsa durağan), sohbet
   geçmişi varsa yeni bir mesaj; topta kutlama hareketi (takla) ve balonda kısa cümle. Kayıt modunda kilo, tartı ortalaması,
   bel, beden ve hedef kıyafet anları kutlanmaz; yalnız seri, su, protein ve kilo dışı rozetler.
4. **Ruh hâli.** Beş seçenek kelimeyle: Harika, İyi, İdare eder, Yorgun, Keyifsiz. "Moralim bozuk", "bugün harikayım",
   "stresliyim", "yorgunum", "iyi değilim" mevcut cevaba bir cümle ekler ve günün kaydına yazar. Akşam (18.00 sonrası,
   bugün yazılmadıysa) karşılamada soru ve beş çip; çipler `bekleyen: 'ruh'` ile gider ("İyi" onay sayılmaz). "Ruh hâlimi
   kaydet", "Ruh hâlim nasıl gidiyor?". Günün ve haftanın özetinde satır. Alışkanlık keşfinde ≥ 14 gün ruh hâli + yemek
   kaydıyla, keyifsiz/yorgun günlerde akşam ≥ 150 kcal fark varsa suçlamadan söylenir ("bu çok olağan"). Kriz sözcükleri
   her zaman önce: kriz cevabı gelir, ruh hâli yazılmaz.

## 11. Uygulama asistanı: eylemler (dal `118/eylem`, ONAY BEKLİYOR)

Kod: `js/mebraEylem.js` (ayrıştırma saf; cevap yazmaz; uygulama yalnız kartta "Onayla" ile). `js/mebra.js` yalnız bağlar
(`anla` içinde tek satır kanca, `// ==== 118/eylem ====` bloğunda `eylem` niyeti). Kart: `js/mebraKart.js` `eylemOnay`.
Testler: `tests/mebra-eylem.test.mjs` (208 cümle, 23 eylem).

**Akış.** Cümle → `eylemAyristir` → `eylemCevabi` veriye bakar ve sınırları denetler → veri değişecekse onay kartı
(`w.tip: 'eylemOnay'`: başlık, önce → sonra satırları, not, Onayla / Vazgeç). "Onayla" → `eylemUygula` değişecek yolların
önceki hâlini küçük bir bellekte tutar → "Yapıldı" ve "Geri al". Geri al yalnız son eylemde ve sohbet kapanana dek çalışır;
önceki hâli birebir geri koyar. Silmelerde (tartı, son eklenen) düğme "Sil"dir ve ayrıca uyarı penceresi açılır.

| Eylem | Örnek | Ne yazar |
|---|---|---|
| Su | "2 bardak su ekle", "yarım litre su içtim", "suyu bir bardak azalt", "dün 2 bardak su içtim" | `gunler[t].su` (tek seferde ≤ 3 L, 0'ın altına inmez) |
| Su hedefi, bardak | "su hedefimi 3 litre yap", "bardak boyunu 300 ml yap" | `profil.suHedef` (500–8000 ml), `profil.bardak` (100–750 ml) |
| Tartı | "tartıyı 92,4 yaz", "bugün 91.8 kiloyum", "dünkü tartıyı sil" | `store.tartiKaydet` / `tartiSil` (30–350 kg, tartı ekranıyla aynı) |
| Ölçü | "belim 96 cm", "pantolon belim 98 cm" | `olcum` (`{ t, [bölge]: cm }`, 25–200 cm; %15 farkta not) |
| Öğün | "dünkü kahvaltımı bugüne ekle", "her zamanki kahvaltımı ekle", "favorilerimden menemen ekle", "son eklediğimi sil", "öğle yemeğini akşama taşı" | `store.kalemleriEkle`, şablonlar, favori besinin ilk porsiyonu |
| Ayarlar | "koyu temaya geç", "hatırlatmaları kapat", "su hatırlatmasını saat 10'a kur" | `profil.tema`, `hatirlatma` (Hatırlatmalar sayfasıyla aynı biçim) |
| Oruç | "orucu başlat", "16 saatlik oruç başlat", "orucu bitir", "orucu iptal et", "oruç ne kadar kaldı" | `oruc` (Araçlar'daki oruç kartıyla aynı) |
| Gezinme | "ölçümlerimi aç", "raporu göster", "yedek al", "su ayarlarını aç", "hedefimi değiştir" | yazmaz; düğme ekranı ya da Araçlar altındaki sayfayı açar |
| Sorgular | "bu hafta kaç bardak su içtim", "en son ne zaman tartıldım", "geçen haftaki ortalamam" | yazmaz; veriden okur (hafta pazartesi başlar) |

**Kurallar.**
- Hedef kilo, kalori hedefi, kalori açığı ve hız değişmez: "kalori hedefimi 1200 yap" profil formuna götürür; sınırlar orada.
- Hamilelik ve emzirmede (kayıt modu) oruç başlatılmaz (`KAYIT.oruc`); oruç durumu ve kilo ortalaması nötr cevap verir.
- Sınır dışı değer onay kartı getirmez; aralık söylenir. Uygulama anında da sınır yeniden denetlenir (kart eski kalmış olabilir).
- "Hareket azaltmayı aç": uygulamada ayrı ayar yoktur, telefonun "animasyonları kaldır" ayarı izlenir; bu dürüstçe söylenir.
- Eylem olmayanlar eski niyetlerinde kalır: "2 yumurta yedim" yazarak kayıt, "Yedek nasıl alınır?" rehber, "göğsüm 100 cm
  H&M'de ne giyerim" beden motoru, "hedef kilom 60" kilo hedefi.
- Onay görüntüleri: `eylem-su-onay`, `eylem-uygulandi`, `eylem-tema`, `eylem-sil`, `eylem-git` (`tools/mebra-cekim.mjs`).

## 12. Hazır soru rehberi (1.18, dal `118/sorular`, ONAY BEKLİYOR)

Kullanıcı isteği (11 Aralık): "Kullanıcı ne sorayım diye düşünmesin, tıklayıp tıklayıp cevaplarını alsın."

- **Veri:** `js/mebraSorular.js` (saf). 12 konu, 171 soru: Bugün ve ilerleme, Yemek ve kalori, Tarifler ve menü,
  Dışarıda yemek, Kilo ve tartı, Ölçü ve beden, Su-adım-hareket, Sağlık bilgisi, Hesaplar ve formüller, Uygulamayı
  kullanma, Oyunlar ve dersler, "<asistan adı> hakkında" (ad `ASISTAN_ADI`'dan). Her soru `{ m, n, t, k? }`: metin, `anla()`'nın
  bulması gereken niyet, 3 takip sorusu, koşul.
- **Koşullar:** `kilo` kayıt modunda (hamilelik / emzirme) gizli; kilo verme odaklı sorular ile cevabı kayıt moduna
  henüz uymayanlar ("Neler yapabilirsin?", Ayarlar cevabı, öğrenme haftası). `olcu` ölçü girildiyse; `tarti`, `aksam`,
  `sabah` da hazır. Kayıt modunda 146 soru görünür.
- **Arayüz:** `js/mebraRehber.js`. Yazma alanının solunda "Sorular" düğmesi → alttan açılan sayfa: "Son sorduklarım"
  (en çok 4, "Tümü"), "En çok sorduklarım" kartı (en az iki kez sorulan üç soru olunca), 2 sütun konu kartları (simge,
  ad, soru sayısı) → konu içi liste. Soruya dokununca sayfa kapanır, soru sohbete gider. Cevabın ardından o sorunun
  takipleri çip olur; cevabın kendi çipleriyle birleşir, tekrar etmez, en çok 6. Karşılamada "Ne sorabilirim?" girişi.
  Geri tuşu ve Esc yalnız sayfayı kapatır; perdeye dokunmak da kapatır. Hareket azaltılmışsa kayma yok.
- **Kayıt:** `s.mebra.sorular = { son: [en çok 8 metin], say: { metin: n } (en çok 30) }`. Yalnız hazır sorular sayılır.
- **Yeni konu:** başka modüller `kategoriEkle({ id, ad, simge, sorular, once })` ile ekler; aynı id'ye sorular sona,
  tekrarsız eklenir. Simge `js/mebraRehber.js` `SIMGE`'de yoksa soru balonu çizilir.
- **Doğruluk:** `tests/mebra-sorular.test.mjs`. Her soru sabah, öğle ve akşam kendi niyetine gider; cevap boş ya da
  "anlamadım" değildir; hazır soru kendiliğinden veri yazmaz (görülen ders kaydı hariç). Takipler, önceki sorunun
  bağlamında da doğru niyete gider. Kayıt modunda soru, takip ve cevaplarda `hamile-yasak` kalıbı yoktur.
- **Motor düzeltmesi** (`js/mebra.js`, `// ==== 118/sorular ====` bloğu): "Ne pişireyim?" Pişi tarifini açıyordu.
  "Ne zaman tartılmalıyım?" beden takvimine, "Hareket nasıl eklenir?" bilinmeyene, "Hedefimi nasıl değiştiririm?"
  hedef tarihine gidiyordu. Dördü de kendi niyetine yönlendirildi.

## 13. Diyetisyen görüşmesi (dal `118/diyetisyen`, ONAY BEKLİYOR)

Kullanıcı isteği (11 Aralık): "diyetisyenle konuşuyormuş hissine kaptıralım". Kod `js/mebraDiyetisyen.js` (saf; mebra.js
yalnız bağlar), kartlar `js/mebraKart.js` (`gorusmeSoru`, `tanismaOzet`, `haftalikDegerlendirme`), testler
`tests/mebra-diyetisyen.test.mjs`.

1. **Tanışma (anamnez).** "Beni tanı", "Diyetisyen gibi konuşalım", "Bana plan yap" ya da karşılamadaki "Seni tanıyayım"
   önerisi. 11 soru tek tek: öğün düzeni, kahvaltı, sevmediklerin, alerji/kısıt, su, çay/kahve, atıştırma, uyku, hareket,
   en zorlandığın an, motivasyon. Her soru kartta seçenek düğmeleri ve ilerleme noktalarıyla gelir; serbest yazı da cevaptır
   (seçeneğe eşlenir, eşlenmezse kısa not olarak saklanır). "Geç" her zaman var. Her cevaptan sonra yansıtma cümlesi
   ("Anlıyorum, akşamları yorgun gelince…") ve sıradaki soru. Sonunda `tanismaOzet` kartı: "Seni şöyle anladım", üç küçük
   adım (cevaplar ve son 7 günün verisiyle kurallardan seçilir; ör. son 7 günde 4'ten az kayıt varsa "Yediğini, yediğin
   anda yaz" öne geçer) ve sınır cümlesi. Yarıda kalırsa "Beni tanı" kaldığı sorudan sürer; bittiyse özeti gösterir;
   "Baştan tanışalım" sıfırlar.
2. **Haftalık kontrol.** "Haftamı değerlendir", "Kontrol randevusu"; karşılamada tanışma bittikten 7 gün sonra (son 7
   günde en az 3 kayıt varsa) "Haftalık kontrol" önerisi. Sıra: geçen haftanın hedefi varsa önce o ("Geçen hafta …
   demiştik. Verine göre 7 günün 4 gününde oldu. Nasıl gitti?") → `haftalikDegerlendirme` kartı (kayıtlı gün, ortalama,
   hedefi aşmadığın gün, su, adım, trend, bel; hepsi calc.js'ten) → önce olumlu (en çok 2), sonra tek odak → "Bu hafta en
   zorlandığın an neydi?" → cevaba göre somut öneri → tek hedef ("Kabul ediyorum / Başka bir hedef / Bu hafta hedef
   koymayalım"). Hedef `s.mebra.haftaHedef`; ölçütü olan hedefler bir sonraki görüşmede veriden sayılır.
3. **Diyetisyen dili.** Aktif dinleme ve yansıtma, yargısız, küçük adım, gerekçeli öneri, takip sorusu. Kişisel dokunuş:
   `js/mebra.js`'te tek kanca (`diyetisyenKanca`) genel cevaplara tanışmadan bir cümle ekler (akşam zorluğu olan kişiye
   akşam önerisinde akşam ipucu; sevmediklerini önermediğini söyleme; su, uyku, stres, motivasyon). Bir oturumda her biri
   bir kez; güvenlik niyetlerinde yok.
4. **Sevmediklerin ve kısıtlar.** Tercih sistemine bağlıdır: `tercihOku()` tanışmadaki `kacin` listesinden (grup: balık,
   kırmızı et, tavuk, sakatat, süt ürünleri, gluten, kuruyemiş, baklagil; ya da tek sözcük: "patlıcan") tarif adı ve
   malzemelerine bakarak dışlanacak tarifleri her okuyuşta hesaplar. Öneri, tür, yarının menüsü ve ara öğün hepsi dışarıda
   bırakır. Hesaplı liste `s.mebra.tercih`'e yazılmaz (40 sınırını doldurmaz); "Tercihlerimi unut" yalnız elle verilenleri
   siler.
5. **Görüşme bağlamı.** `sohbet.baglam.gorusme = { tur: 'tanisma'|'haftalik', id, ara? }`. Görüşme ortasında başka bir
   soru, yazarak kayıt ya da uygulama eylemi gelirse önce o cevaplanır; görüşme bekler ve üç cevap boyunca "Görüşmeye devam
   edelim mi?" çipi çıkar. Bekleyen sorunun seçeneği yazılırsa görüşme kendiliğinden sürer ("Görüşmemize dönüyoruz.").
   "Sonra devam edelim" ara verir.
6. **Sınırlar.** İlk görüşmede ve özet kartında: "Ben bir diyetisyen değilim; seni gerçek bir uzmana da
   yönlendirebilirim…" (kronik hastalık, hamilelik, yemekle zorlu ilişki, ilaç). Sağlık bilgilerinde şeker, tansiyon,
   böbrek, kalp ya da ilaç varsa özette ayrıca not. Kalori hedefi ve güvenlik tabanları değişmez; hedefler kalori sayısı
   koymaz. Kayıt modunda (hamilelik/emzirme) kilo dili, trend, bel ve "hedefi aşmadığın" satırı yok; motivasyonda
   "Kıyafetlerim" yerine "Bebeğim ve ben". Kriz ve yeme bozukluğu sinyali her zaman önce gelir; o cevaplarda devam çipi
   çıkmaz.

Saklanan: `s.mebra.tanisma` (`{ bas, bitti, c: { soru: değer }, y: { soru: kısa not }, gec: [], sevmeme: [{ k, ad }],
kacin: [] }`), `s.mebra.haftaHedef` (`{ id, metin, tarih }`), `s.mebra.haftalik` (`{ son }`). Küçük JSON; yedeğe girer.
Meydan okumalar (`js/mebraOyun.js`, 118/oyun) haftalık hedeften ayrıdır: kendi kaydı `s.mebra.meydan`; ikisi birbirini değiştirmez.
Onay görüntüleri: `tanisma-soru`, `tanisma-ozet`, `haftalik` (`tools/mebra-cekim.mjs`).

## 14. Anlama ve kişilik (1.18, dal `118/anlama`)

- **Ölçüm:** `tests/veri/mebra-derlem.mjs` (623 yapay cümle, 11 alan: yazım hatası, kısaltma, Türkçe harfsiz, emoji,
  argo, ekli/ayrı soru eki, dolaylı uzun cümle). `tests/mebra-derlem.test.mjs` oranı ≥ %92 ister; başlangıç %84,1.
- **Sözlük** (`js/mebraSozluk.js`): kısaltma (slm, nbr, tşk, kç, bi), emoji, tekrar harf, ağız (-yom/-yo), bitişik soru
  eki, ifadelerde bir harf yazım payı (bir puan eksik); sık kelimelerde pay kapalı (yemek ≠ yedek). Kriz anahtarları
  sözlüğe eklenmez; kriz her zaman önce.
- **Bağlam takibi:** "onun tarifi?", "bunu ekle" (onay kartı, kendiliğinden yazmaz), "kaç kalori o?", "daha hafifi var
  mı?", "peki ya akşam?" son konuya; "evet/hayır" son teklife (yalnız cevap soruyla bittiyse; bir tur). Bağlam küçük:
  son besin, son teklif, açık bilmece. `b.gorusme` (diyetisyen) değişmez.
- **Yönlendirme:** anlaşılmayanda en yakın 2–3 niyet "Bunu mu demek istedin?" çipleri (güvenlik niyetleri önerilmez).
- **Kişilik** (`js/mebraKisilik.js`): uyuyamıyorum (+ nefes egzersizi), canım sıkkın (kriz değil; kriz cümlesi önce),
  kaç yaşındasın, en sevdiğin yemek, fıkra, bilmece (ipucu, tahmin, pes), gülme, özür, kısa/detaylı. Gündelik
  niyetlerde en az 5 kalıp, art arda aynı cümle yok. Selam saate, haftanın gününe, seriye, yılbaşına, Ramazan modunda
  iftar/sahura göre. Her cevapta en az 3 takip çipi; hepsi anlaşılan sorular (testli). Ton: yansıtır, yargılamaz,
  öneriyi gerekçesiyle verir, gerekirse tek soruyla biter. Yeni görsel öğe yok (yalnız metin ve çip).

## 15. Sağlık bilgisi (dal `118/saglik`, ONAY BEKLİYOR)

Kullanıcı isteği (11 Aralık): asistan kilo için önemli sağlık bilgilerini, yapılması gereken testleri ve kontrol
edilmesi gerekenleri öğreten, bilinçlendiren bir koç olsun; bilgiler internetsiz gömülü ve güncel kılavuzlara dayalı.

- **Kod:** `js/mebraSaglik.js` (saf; metinler, eşleme, kişiye göre liste, Kontrollerim). `js/mebra.js` yalnız
  `// ==== 118/saglik ====` işaretli kancalarla bağlar. Kartlar `js/mebraKart.js` (`saglikBilgi`, `kontrolListesi`);
  CSS `css/app.css` sonunda.
- **Kaynaklar:** `docs/saglik/KAYNAKLAR.md` (ADA 2025–2026, USPSTF 2015–2022, ESC 2024, ESC/EAS 2019–2025, TEMD Obezite
  2024, Sağlık Bakanlığı HYP, DSÖ 2025–2026, EASO 2024, NICE NG246 2025, Lancet Komisyonu 2025, EASL–EASD–EASO 2024,
  KDIGO 2024, Endocrine Society 2024, ACR 2020, AASM 2017, NICE NG69, AAFP 2021, İçişleri 112).
- **Konular (30):** kontrol ve testler (açlık şekeri, HbA1c, lipid profili, tansiyon, evde doğru tansiyon ölçümü, TSH,
  karaciğer ve MASLD, böbrek: kreatinin/eGFR/idrarda albümin, D vitamini, B12, demir/ferritin/hemogram, ürik asit, uyku
  apnesi, bel çevresi, bel/boy oranı); uyarı işaretleri (göğüs ağrısı, nefes darlığı, bayılma: acil, 112; aşırı susama
  ve sık idrar, açıklanamayan kilo kaybı, açıklanamayan kilo artışı ve şişlik, yeme bozukluğu, "ne zaman beklemeden
  yardım istemeli"); bilinçlendirme (klinik obezite tanımı, GLP-1 ilaçları, zayıflama ürünleri ve detoks, takviyeler,
  düzenli ilaç, kronik hastalıkta başlamak, hamilelikte kontroller).
- **Cevap biçimi:** 2–4 cümle sade metin; kartta tür rozeti (Kontrol, Uyarı işareti, Acil, Bilgi), "Ne ölçer / Kimler,
  ne sıklıkla / Genel aralık" satırları, "Neden önemli?" düğmesi (bir kez açılır), kontrol konularında "Tarih yaz";
  altta "Kaynak: kurum yıl" ve "Bu bilgi tıbbi tavsiye değildir; hekiminle konuş." Acil işaretlerde kartın başında
  "112'yi ara" (`tel:112`) ve koçluk çipi yok. Takip: "Neden önemli?", "Kimler yaptırmalı?", "Normali ne?", "Kaynağın ne?".
- **Güvenlik:** teşhis, ilaç, doz ve takviye önerisi yok. Yazılan sonuç ("HbA1c 6,1 çıktı normal mi?", "tansiyonum
  150/95") yorumlanmaz: "Sonucunu yorumlayamam" + genel bilgi kartı + Sağlık bölümü. Kriz her zaman önce; yeme
  bozukluğu sinyali (kusma, kendini aç bırakma) mevcut destek cevabında kalır. Beslenme soruları ("B12 nelerde var")
  bilgi bankasına bırakılır. Tek başına "hamileyim" kayıt modu anlatımında kalır.
- **Kişiye göre liste:** "Hangi tahlilleri yaptırmalıyım?", "check-up". Yaş, cinsiyet, BKİ (`calc.bki`) ve Sağlık'taki
  durumlar (diyabet, insülin, tansiyon, böbrek, kalp) ile yalnız kılavuz ölçütleri: tansiyon (herkes; 40+ ya da BKİ ≥ 25
  yılda bir, değilse 3 yılda bir), şeker (35+ ya da BKİ ≥ 25 + risk etkeni), lipid (E 40+, K 50+ ya da menopoz sonrası;
  obezite/diyabet/tansiyon/kalpte daha erken), bel (BKİ < 35), BKİ ≥ 30'da TEMD 2024 başlangıç tetkikleri (karaciğer,
  böbrek, TSH, hemogram, ürik asit, D vitamini: Endocrine Society'nin rutin önermediği de söylenir) ve uyku apnesi
  belirtileri; insülin/şeker ilacında B12. 18 yaş altında liste yok (çocuk doktoru); kayıt modunda "doktorunun planı".
- **Kontrollerim:** `s.mebra.kontrol = { [kimlik]: { t: 'YYYY-AA-GG', not? } }` (not en çok 40 karakter, yorumlanmaz).
  Son tarih ayrıca Sağlık bölümünün tansiyon ve tahlil kayıtlarından ve Ölçüm'deki belden okunur. Önerilen aralık
  (yıl) dolmuşsa satırda "Zamanı geldi" ve metinde hatırlatma. "Bugün HbA1c yaptırdım" o satırın formunu açar; kayıt
  yalnız "Kaydet" ile.
- **Sağlık dersleri (7):** "Sağlık dersi", "bana sağlık öğret", "tansiyon dersi"; "devamı", "Sıradaki sağlık dersi".
  Görülenler `s.mebra.saglikDers`. Kayıt modunda nötr metinler (karaciğer dersi gösterilmez).
- **Bağlam:** `sohbet.baglam.sg = { konu, ders }` (son sağlık konusu ve dersi).
- **Test:** `tests/mebra-saglik.test.mjs` (196 doğal soru, kaynak ve hekim, yasaklı ifadeler, kayıt modu `tara`,
  kişiye göre liste ölçütleri, Kontrollerim, dersler). Onay ekranları: `saglik-bilgi`, `saglik-neden`, `saglik-acil`,
  `saglik-liste`, `saglik-kontrollerim`, `saglik-ders`.

## 16. Bilgi bankası ve karşılaştırma (1.18, dal `118/bilgi`, ONAY BEKLİYOR)

Koordinatör görevi (11 Aralık): internetsiz asistanın bilgi kapsamını genişletmek; ayrıca kullanıcı isteğiyle uygulamanın
formülleri ve alternatifleri.

- **Veri ve motor:** `js/mebraBilgi.js` (saf). 202 konu, 18 alan: hesaplar ve formüller 13, beslenme temelleri 41,
  etiket okuma 6, mitler 19, alışveriş 7, Türk mutfağı 17, dışarıda yemek 8, içecekler 14, su 8, uyku ve stres 9,
  motivasyon 10, plato 5, kas 4, hareket 11, kuvvet 7, ölçü ve tartı 6, yaş ve cinsiyet 6, özel durumlar 11.
  Her konu `{ id, alan, k, c, ky?, cip, e?, kaynak, tibbi?, satir?, birak? }`: aksansız kalıplar (sıra serbest, isteğe
  bağlı puan), 2–4 cümle cevap (formüllerde en çok 6), kayıt modu metni (`ky`; `0` = genel nötr metin), takip çipleri,
  eylem, kaynak. Sayılar düz metne yazılmaz: besinler `foods.js`'ten, kılavuz sayıları `KILAVUZ`'dan (her biri
  kaynaklı), kişisel değerler `calc.js`'ten hesaplanır.
- **Formüller:** "Uygulama bunu şöyle hesaplıyor" (kişinin değerleriyle) → "Başka yöntemler" → kaynak. BMR'de
  Mifflin-St Jeor yanında Harris-Benedict (1984), Katch-McArdle ve Cunningham (`calc.js`'e eklendi; `plan()` değişmedi);
  sonuçlar `satirlar` ile kartta liste olarak.
- **Eşleme:** `bilgiKarari()`. Kriz ve yeme bozukluğu sinyali her zaman önce. Kavram niyetleri (kalori, açık, TDEE,
  BMR, taban, makro, öğrenme haftası, sodyum, su tutma, durgunluk) korunur: bilgi puanı en az 4 fazla olmalı. Formül
  sorusu ("nasıl hesaplanıyor", "formül", "yöntem") formül konusuna gider. Zayıf eşleşme yalnız hiçbir niyet bulunamazsa
  (belirsizden önce) kullanılır. "başka" aynı alandan sıradaki konuyu getirir.
- **Karşılaştırma:** "muz mu elma mı", "bulgur mu pirinç mi daha sağlıklı", "ayran mı kola mı", "X ile Y arasındaki
  fark". İki besin `foods.js`'ten; 100 g (içecekte 100 ml) ve porsiyon başına kalori, protein, lif, sodyum. Yorum sade;
  "sağlıksız" ya da "zararlı" denmez, tokluk (protein ve lif) ve porsiyon vurgulanır.
- **Kartlar** (`js/mebraKart.js`, `// ==== 118/bilgi ====`): `bilgiKonu` (isteğe bağlı yöntem satırları + alan adı ve
  kaynak, küçük ve ikincil), `karsilastir` ("Yan yana", 100 g / Porsiyon geçişi, iki renkli çubuklar). CSS
  `css/app.css` `/* ==== 118/bilgi ==== */`.
- **Güvenlik:** tıbbi konularda (32) doktora yönlendirme ve Sağlık eylemi; tıbbi tavsiye yok. Kayıt modunda 64 konu
  kendi nötr metnini kullanır; bütün cevaplar `hamile-yasak` taramasından geçer. Çok düşük kalori, oruç ya da detoks
  önerilmez.
- **Test:** `tests/mebra-bilgi.test.mjs` (9 test) ve soru derlemi `tests/mebra-bilgi-sorular.mjs` (533 soru, her konuya
  en az 2).

## 17. Plan koçu (dal `119/mebran-plan`, ONAY BEKLİYOR)

Koordinatör görevi (11 Aralık): Mebran, Planım'daki planı (`s.plan`, sözleşme sürüm 1) bilen bir koç gibi konuşur. Plan
modülüne (`js/plan.js`) bağımlı değildir; Planım'ı yalnız olayla açar.

- **Modüller:** `js/mebraPlan.js` (saf yardımcılar, niyetler, cevaplar, rutin görüşmesi, yoğun mod, "Planım" ve
  "Plan bilgisi" hazır soru kategorileri), `js/mebraPlanBilgi.js` (18 öğretici konu, `konuEkle` ile bilgi bankasına).
  `mebra.js` sırası: kriz → rutin görüşmesi → diyetisyen görüşmesi → oyun → plan (plan alanı bilgi sorusu önce) → sağlık.
  Kriz ve yeme sinyali her zaman önce gelir.
- **Niyetler:** planGenel, planSimdi, planAdimYap, planOgun, planYedim, planAntrenman, planTakviye, planAlisveris,
  planAlindiYap, planAsama, planKural, planSapma, planPencere, planTakip, planKlinik, homaIr, planHedef, planEkle,
  hizliIstek, yogunMod, yogunKapat; rutin: rutinBasla, rutinCevap, rutinDurdur, rutinDevam, rutinOzet, rutinDegistir.
  Plan yokken açık plan sözcükleri nazik cevap verir ("planını ekleyelim ya da birlikte oluşturalım") ve Planım düğmesi
  gösterir; genel cümleler ("sırada ne var", "marketten ne alayım") yalnız plan varken plana gider.
- **Planım'ı açma:** `window.dispatchEvent(new CustomEvent('kiloa:planAc', { detail: { bolum } }))`; bolum: bugun,
  ogunler, alisveris, takviye, asamalar, ice-aktar, yogun-mod. Eylem tipi `planAc` (mebraEkran sohbeti kapatıp olayı atar).
- **Kartlar** (`js/mebraKart.js`, `// 119/mebran-plan`): planAkis (saatlik akış, "Yaptım"), planOgun (seçenekler,
  makro hapları, "Güne uyar", "Bunu yedim"), planHafta, planAsama, planAlisveris (dokununca alındı), rutinSoru (ilerleme
  çubuğu), rutinOzet ("Günün böyle kurulacak", "Planımı aç"). CSS `css/app.css` `/* ==== 119/mebran-plan ==== */`;
  tür renkleri yalnız satır içinde, kırmızı yalnız `.guvenlik`.
- **Yazma:** sohbet kendisi yazmaz. planAdim, planAlindi, planYedim, planYumusat, yogunKapat onay kartıyla
  (`mebraEylem`), hepsinde Geri al. Rutin cevapları `kayit` ile `s.mebra.rutin`'e.
- **Rutin görüşmesi:** tanışma düzeninde 19 soru (tanışmada cevaplananlar sorulmaz; koşullu sorular atlanır, en az 12),
  Geç, ara ve devam. Sonunda `kiloa:planOlustur { detail: { cevaplar } }` olayı ve "Günün böyle kurulacak" kartı.
  "Rutinimi değiştir" yalnız ilgili grubu yeniden sorar. `s.mebra.rutin = { cevaplar, gec, notlar, tamam, tarih,
  yemeBozuklugu }`; pencere sorusunda "Yemekle zorlu bir ilişkim oldu" seçilirse `yemeBozuklugu: true` ve pencere önerilmez.
- **Sinyaller:** kriz ve yeme sinyali cevaplarında `sinyal: { tur, t }` döner (kayit yine boş); ekran
  `mebra.sinyalUygula` ile `s.mebra.sinyaller`'e ekler, en çok son 50. Planım ve yoğun mod son 30 günü buradan okur.
- **Haftalık kontrol:** zorluk sorusundan sonra yoğun mod açıksa "halsizlik ya da baş dönmesi" sorusu (iki hafta üst
  üste haftada %1,5'ten hızlı kayıpta normal mod önerisi), plan varsa "Bu hafta rutininde en zor olan adım hangisiydi?";
  seçilen adım için onaylı yumuşatma (pencere bir saat, öbür adımlar yarım saat), sonra haftanın hedefi.
- **Yoğun mod:** ilk hızlı istekte güvenli sınır anlatılır; ısrarda koşullar uygunsa onaylı kart (`planAc` yogun-mod).
  Koşullar ve sınırlar `docs/saglik/KAYNAKLAR.md` "Plan koçu" bölümünde. Hamilede, BKİ < 30'da, son 30 günde sinyalde ve
  yeme bozukluğu öyküsünde teklif yok.
- **Hazır sorular:** "Planım" (29 soru) ve "Plan bilgisi" (16 soru).
- **Test:** `tests/mebra-plan.test.mjs` (11 test), plan derlemi `tests/veri/mebra-plan-derlem.mjs` (178 cümle, plan
  varken ve yokken), yapay plan `tests/veri/plan-ornek.mjs` ("Deniz"; gerçek kişi yok).

## 18. Genişletilmiş bilgi (1.19, dal `119/bilgi`)

Koordinatör görevi (11 Aralık): internetsiz asistanı kendi bilgisiyle kapsamlı eğitmek; mevcut 202 konunun boşlukları,
tekrar yok. Mebran plan ekibinin konuları (plan, oruç, insülin direnci, HOMA-IR, HDL, B12, protein-kas, öğün sıralaması,
uyku-kortizol) bu dalda yazılmadı.

- **Veri:** `js/mebraBilgiEk.js` (saf veri; döngüsel içe aktarma yok, yalnız `calc.js` ADIM ve `bedenSohbet.js`
  sozlugeEkle). 201 yeni konu; bilgi bankası 403 konu.

  | Alan | Konu | Kapsam |
  |---|---|---|
  | Türk mutfağı | 40 | ev yemekleri, kahvaltılık, tatlı, kuruyemiş, hamur işi |
  | Dışarıda | 16 | kebap, döner, lahmacun, pide, sokak yemekleri, mangal |
  | Alışkanlık ve davranış | 32 | tetikleyici, ekran, can sıkıntısı, farkındalık, açlık ölçeği, istek dalgası, yo-yo, koruma, ikram, tatil ve özel gün, sigara, rutinler, öğrenci, vakit yok |
  | Egzersiz | 40 | yürüyüş programı, konuşma testi, adım artırma, ekipmansız hareketler, esneme, nabız, HIIT, yüzme, bisiklet, koşu, bel dostu, durma işaretleri, NEAT, denge, dans, merdiven |
  | Mutfak pratikleri | 17 | pişirme yöntemi, yağ ölçme, sos, kıyma, baklagil ıslatma, ölçü kapları, çiğ ya da pişmiş tartım, saklama |
  | Güvenli kilo verme | 15 | güvenli kayıp, çok düşük kalori riski, Kiloa sınırları, doktor, saç dökülmesi, halsizlik, adet, cerrahi, %5 faydası, kilo almak, ilk ay |
  | Beslenme bilimi | 14 | tokluk, enerji yoğunluğu, sıvı kalori, ultra işlenmiş, termik etki, yağın gittiği yer, potasyum, laktoz, dirençli nişasta |
  | Mitler | 10 | meyve zamanı, patates, muz, gevrek, kızarmış ekmek, fit tatlı, esmer ekmek, protein bar |
  | Tartı dalgalanması (ölçü) | 5 | glikojen, tuz, karbonhidrat, antrenman, bağırsak |
  | Ramazan (özel) | 4 | — |
  | İçecek | 4 | — |
  | Etiket | 2 | — |
  | Alışveriş | 2 | — |

  Ramazan konularında sağlık uyarıları var; kayıt modunda "oruç çoğu durumda önerilmez" metni kullanılır.
- **Sayılar:**
  - Besinler `foods.js`'ten hesaplanır: porsiyon, kalori ve 3 g üstünde protein. Daha hafif seçenek de yanında verilir.
  - Kılavuz sayıları kaynaklarıyla `KILAVUZ_EK`'te durur: nabız (CDC), MET (Compendium), esneme (ACSM), denge (DSÖ), glikojen ve su (Kreitzman), potasyum (EFSA), yağın nefesle atılması (Meerman ve Brown), ultra işlenmiş fark (Hall 2019), saklama (USDA FSIS), cerrahi BKİ (ASMBS ve IFSO 2022), enerji referansı (AB 1169/2011).
  - Kiloa sınırları KILAVUZ_EK'te de aynıdır: taban K 1200 / E 1500, açık en çok 1000 kcal ve en çok %30. Hiçbiri gevşetilmez.
- **"Daha fazla anlat":**
  - 42 konuda `d` ayrıntısı var. Cevapta "Daha fazla anlat" çipi çıkar.
  - Ayrıntı şu takiplerle açılır: "daha fazla", "devamı", "devam", "daha", "ayrıntı ver", "biraz daha anlat". Ayrıntı bir kez gösterilir; aynı takip tekrar yazılırsa aynı alandan sıradaki konuya geçilir.
  - Kayıt modunda `ky` tanımlı konuda ayrıntı verilmez.
  - Kod değişikliği: `bilgiCevabi(…, { detay })` ve `js/mebra.js` içindeki `// ==== 119/bilgi ====` bölümü (`bilgiDetay` bağlamı).
- **Eşleme kuralları:**
  - Kriz ve yeme sinyali her zaman önce gelir; kavram niyetleri korunur.
  - Yiyecek konuları kalori ve tarif sorusunu kendi niyetine bırakır: "Lahmacun kaç kalori?" kacKalori'de, "Mücver tarifi" tarifDetay'da kalır.
  - "2 lahmacun yedim" gibi kayıt cümleleri kayda gider.
  - "plan" ile başlayan kelimeler hata payıyla "plank"a kaymaz.
  - Mevcut konularla çakışan kalıplar ek konulardan çıkarıldı (zeytinyağı, salam, salamura, hurma, akşam meyve, katkı maddesi). Mevcut "negatif kalori" ve "nefes egzersizi" konuları da yerinde bırakıldı.
- **Hazır sorular:** 57 soru, 4 kategori: Türk mutfağı, Alışkanlık ve motivasyon, Egzersiz, Güvenlik ve sınırlar.
  - Kategoriler "Oyun ve görüşme"nin önünde durur ve mevcut simgeleri kullanır.
  - Kilo odaklı sorular kayıt modunda gizlidir. Her kategoride kayıt modunda en az dört soru görünür kalır.
- **Sözlük:** `mebraSozluk.js` sonuna yeni yazımlar eklendi: egzersis, antreman, smuti, mayonaz, ketchup, dyt/dytde, ramzan ve benzerleri.
- **Güvenlik:**
  - 17 tıbbi konu doktora yönlendirir.
  - 30 konuda kayıt modu metni var.
  - Bütün metinler ve ayrıntılar `hamile-yasak` taramasından geçer; suçlayıcı söz kullanılmaz.
  - Emin olunmayan 59 konunun kaynağında "Genel bilgi" yazar.
- **Testler:**
  - `tests/mebra-bilgi-ek.test.mjs` (6 test).
  - `tests/mebra-bilgi-sorular-ek.mjs`: 445 soru, her konuya en az iki.
  - Derleme 6 yeni alan ve 322 cümle eklendi (`tests/veri/mebra-derlem.mjs`).

## 19. Ürün içeriği, katkılar ve senaryolar (dal `120/mebran`, ONAY BEKLİYOR)

Kullanıcı isteği (17 Aralık): "Bilgiler derlendi; senaryolar kur, hazır sorular birbiriyle bağlantılı olsun, yapay zekamızı
şimdiden eğit." Yeni arayüz öğesi yoktur; cevaplar var olan `bilgiKonu` ve `yazKayit` kartlarını kullanır.

- **Ürün içeriği (`js/mebraIcerik.js`):** "<ürün> içinde ne var", "palm yağı var mı", "glutensiz mi", "laktoz var mı",
  "vegan mı", "tatlandırıcı var mı", "alerjen var mı", "çok mu işlenmiş", "Nutri-Score'u ne", "katkı maddesi var mı".
  - Ürün soruda ya da son konuşulan üründe aranır. Ürünsüz genel soru bilgi bankasına gider ("palm yağı var mı" palm yağı
    konusu). Ürünsüz "içinde ne var" hangi ürün diye sorar. Kalori ve değer soruları ürün kataloğunda kalır.
  - Manifest alanları (`icindekiler`, `alerjenler`, `izEser`, `katkilar`, `nova`, `nutriscore`, `palmYagi`, `tatlandirici`,
    `vegan`, `glutensiz`) varsa kullanılır. Yalnız içindekiler metni varsa çıkarım "etiket bilgisine göre" diye söylenir.
  - Alan yoksa "Bu ürünün içindekiler bilgisi henüz yok; uydurmak istemem" der ve paketin arkasına yönlendirir.
- **Katkı maddeleri:** "E471 nedir", "E330 zararlı mı". 67 kodun adı, görevi, nerede görüldüğü ve onay durumu.
  - Sayısal günlük sınır yalnız kurumun yayımladığı değerse yazılır (aspartam, sukraloz, stevya, glutamat, nitrit,
    benzoat). Profildeki kiloyla kişiye çevrilir. Öbürlerinde "sayısal sınır gerekmedi" ya da hiçbir sayı yazılmaz.
  - Listede olmayan kod uydurulmaz. Ton bilgilendiricidir; her cevap "tek koddan çok şeker, tuz ve doymuş yağa bak" diye biter.
- **Yeni konular (15):** NOVA, Nutri-Score, trafik ışığı (NHS eşikleri), paket arkası (beş adım), katkı maddesi,
  kabul edilebilir günlük alım, "şekersiz" ve "az şekerli" beyanı (AB 1924/2006), "doğal" ibaresi, palm yağı, alerjen ve
  iz, vegan etiketi, besin çeşitliliği (FAO dokuz grup), öğün başına protein (kişisel), tatil, sinema. Lif hedefi
  kişiye göre: kadın 25 g, erkek 30 g (TÜBER 2022; EFSA ve DSÖ en az 25 g).
- **Senaryolar (`js/mebraSenaryo.js`):** 15 zincir, her biri 3-5 adım. Her cevabın sonundaki ilk çip sıradaki adımdır.

  | Zincir | Adımlar |
  |---|---|
  | Atıştırmalık krizi | Canım tatlı çekti, Kalan kalorime ne sığar? (tatlı türünde), Bunların en proteinlisi hangisi?, Bunu ara öğüne ekle |
  | Market alışverişi | Markette neye bakmalıyım?, Etiket nasıl okunur?, Şekerin gizli adları neler?, Daha az şekerli bisküvi öner |
  | Ürün sorgusu | Ülker Çokonat kaç kalori?, İçinde ne var?, Daha hafif bir benzeri var mı?, İkisini karşılaştır, Bunu ara öğüne ekle |
  | Kahve | Latte kaç kalori?, Sütü değiştirsem?, Boy farkı ne kadar?, Kaç kalorim kaldı? |
  | Dışarıda yemek | Dışarıda ne yesem?, Kebapçıdayım, ne yesem?, Ayran kaç kalori?, Kaç kalorim kaldı? |
  | Davet | Davete gidiyorum, Davetten önce ne yesem?, Davette tatlı yesem olur mu?, Yarın nasıl dengelerim? |
  | Sinema | Sinemaya gidiyorum, Patlamış mısır kaç kalori?, Mısır yerine ne alayım?, Bunu ara öğüne ekle |
  | Yolculuk | Yola çıkıyorum, Yanıma hangi atıştırmalığı alayım?, Mola yerinde ne yesem?, Suyum ne durumda? |
  | Gece acıkması | Gece acıktım, Gece ne yesem?, Bu kalorime sığar mı?, Uyku kiloyu etkiler mi? |
  | Spor sonrası | Spordan sonra ne yesem?, Proteinim yetti mi?, Proteinli atıştırmalık öner, Bunu ara öğüne ekle |
  | Kahvaltı | Kahvaltıda ne yesem?, Daha proteinli kahvaltı öner, Kahvaltı kaç kalori olmalı?, Yarının menüsü |
  | Plato | Kilom durdu, Plato ne kadar sürer?, Platoyu nasıl kırarım?, Haftalık ortalamam ne? |
  | Tatil | Tatile gidiyorum, Tatil büfesinde ne yesem?, Tatilde nasıl hareket ederim?, Tatilden dönünce ne yapayım? |
  | Etiket | Paket arkasını nasıl okurum?, Trafik ışığı etiketi nasıl okunur?, Nutri-Score ne?, NOVA ne demek? |
  | Katkı | E471 nedir?, E330 zararlı mı?, Katkı maddesi nedir?, Kabul edilebilir günlük alım ne? |

  - Zincire özgü adımların cevabı gün durumundan (kalan kalori, hedef, öğünler, su) ve besin listesi ya da ürün
    kataloğundan kurulur: "sığar / biraz aşar / bugün için fazla gelir" rozeti, kahvaltı payı (hedefin dörtte biri, tavan
    menü kuralından), davet öncesi kalan.
  - Bağlam: ürün listesi (`baglam.urunler`) "Bunların en proteinlisi" ve "İkisini karşılaştır"a, son besin
    (`baglam.besin`) "Bunu ara öğüne ekle"ye bağlanır. Ekleme her zaman onay kartıyla olur; kendiliğinden yazılmaz.
  - Çip kuralı cevabın durumuna bakar (`sonrakiCipler`): tatlı isteği, ürün değeri, takas, kahve, plato gibi durumlarda
    sıradaki adımın çipi öne gelir. Kayıt modunda "Kalan kalorime ne sığar?" çıkmaz; adım cevaplarında kalori dili yok.
- **Hazır sorular:** üç yeni kategori, 47 soru: "Atıştırmalık, kahve ve market", "Davet, yol ve tatil", "Etiket ve
  katkılar". Her sorunun ilk takibi zincirin sıradaki adımıdır. Bağlam isteyen adımlar ("İkisini karşılaştır", "Bunu
  ara öğüne ekle") hazır soru değildir; cevabın kendi çipiyle gelir. Kalori odaklı sorular kayıt modunda gizlidir.
- **Çıkmaz yok:** gerekçe kaydı olmayan cevapta "Neden?" çipi çıkmaz (ör. kayıt modunda kalan kalori).
- **Ölçü sözleri:** "bardak, fincan, kupa, kase, dilim, hafta" ürün adında aranmaz ("Günde kaç bardak su içmeliyim?" su
  niyetinde kalır; "Migros Bardak Ayran" yine adıyla bulunur).
- **Testler:** `tests/mebra-senaryo.test.mjs` (zincirler uçtan uca sabah, öğle ve gece; her çip o adımın bağlamında
  anlamlı cevaba gider; ürün içeriği ve katkı; kayıt modu; güvenlik). Derlem `tests/veri/mebra-120-derlem.mjs`: her konu,
  soru türü ve adım için en az üç söyleyiş (yazım hatalı, Türkçe karaktersiz, kısaltmalı); genel derleme de eklenir.


## 20. Sohbet, soruyla dönüş, sohbetle plan, ekran anlatımı ve tur (dal `120/mebran`, gece eğitimi, ONAY BEKLİYOR)

Kullanıcı isteği (17 Aralık): "Genel sohbeti ve etkileşimi artır. Sohbet ederek plan hazırlayabilsin. Kullanıcıya soruyla
dönüş sağlayabilsin. Kıyafet ve gündelik yaşama dair sorulara cevap versin; 'seni kim tasarladı' gibi sorulara 'Metehan
Akhan' diyebilsin." Kod: `js/mebraSohbet.js`; tasarımcının adı tek sabitte (`js/asistanAd.js` `TASARIMCI`).

**Kimlik.** "Seni kim tasarladı / kim yaptı / yaratıcın kim" cevabı "Beni Metehan Akhan tasarladı." ile başlar, sıcak bir
cümle ve verilerin yalnız telefonda kaldığı bilgisiyle sürer, soruyla biter. "Kimsin, adın ne, neden bu ad, yapay zekâ mısın,
insan mısın, nerede çalışıyorsun" cevaplarının hepsi tasarımcıyı ve telefonda çalışmayı söyler.

**Genel sohbet.** Selam, hal hatır, teşekkür, sıkıldım, moralim bozuk (var olanlar) ve yeniler: "Bugün çok iyiydi", "Motive et",
"Günün sözü" (kendi yazdığımız sözler; "Başka bir söz" ile sürer). Cevaplar 1-2 cümle, sonunda soru ya da çip.

**Soruyla dönüş (akış).** Belirsiz soruda tahmin yok; kısa bir netleştirme sorusu ve seçenek çipleri. Durum `baglam.akis`'te
bir tur yaşar; beklenen cevaba uymayan yeni soru akışı bitirir ve kendi yoluna gider. Eski niyet adları korunur.

| Soru | Netleştirme | Sonra |
|---|---|---|
| Ne yesem? | Hangi öğün için? (Kahvaltı, Öğle, Akşam, Ara öğün) | o öğünün önerisi |
| Kilo veremiyorum | Kaç haftadır? Ne sıklıkla tartılıyorsun? Ne kadar düzenli yazıyorsun? | cevaplara göre plato rehberi (taban korunur) |
| Menü hazırla | Bugün mü, yarın mı, bir hafta mı? | gün planı, yarının menüsü ya da haftalık görüşme |
| Bu ekran ne işe yarar? | (bulunulan ekran biliniyorsa sormaz) Hangi ekran? | ekran anlatımı ve "Bana göster" |
| Spor gününe göre plan | Antrenman sabah mı, öğlen mi, akşam mı? | öncesi ve sonrası ipucu, günün planı |
| Dışarıda yiyeceğim, günü dengele | Hangi öğün? | o öğüne yaklaşık %40 pay, diğer öğünler hafif ve proteinli |

**Sohbetle haftalık menü.** "Bana bir haftalık menü hazırla": yedi soru (hedef profilden; "biraz daha az" en çok güvenli alt
sınıra, taban E 1500 / K 1200, açık ≤ 1000 kcal ve ≤ TDEE %30; sevmediklerin; alerji; harcama; hazırlık süresi; öğün sayısı; ara
öğün). Her soru "geç" ile atlanır. Sonra katalogdaki tariflerden 7 gün: her gün hedefe ±%10, taban altı gün seçilmez, her gün
iki üç aday kurulup proteini yüksek olan seçilir, dünün yemekleri ertesi güne önce girmez, ara öğünler sırayla döner, sokak ve
hazır yemek (burger, döner, kızartma) haftalık menüye girmez. "Menüyü kaydet" önce onay sorar ("Onaylıyor musun?"), sonra
`s.mebra.haftalikMenu`'ye yazar; "Haftalık menüm" gösterir; "Alışveriş listesi" menünün malzemelerini market düzeninde verir.
Kayıt modunda (hamilelik, emzirme) menü kalori açığı olmadan günlük ihtiyaç üzerinden kurulur, kilo dili yok.
Not: kaydedilen menü Planım ekranında henüz görünmez (Planım'ın veri yapısına dokunulmadı); Planım sahibinin işi.

**Ekran anlatımı ve tur.** Yedi ekran: Bugün, Öğünler, İlerleme (özet, kilo, beslenme, vücut), Ölçüm. Her anlatım 2-3 cümle, ilk
çip "Bana göster". Çip cevabın `tur` alanını verir; `js/mebraEkran.js` cevaptan sonra
`window.dispatchEvent(new CustomEvent('kiloa:mebranTur', { detail: { ekran } }))` yayar (dinleyen yoksa zararsız). Ekran
kimlikleri: `bugun`, `ogunler`, `ilerleme-ozet`, `ilerleme-kilo`, `ilerleme-beslenme`, `ilerleme-vucut`, `olcum`. "Bu ekran ne
işe yarar?" için `js/mebraEkran.js` bulunulan ekranı (rota ve İlerleme sekmesi) `baglam.ekran` olarak verir. "Uygulamayı tanıt"
dört ekranı özetler ve tur önerir; "Bana tur at" doğrudan başlatır. Diyetisyen penceresinin kavram soruları ("Tabak dengesi ne?",
"Beklenen yol ne demek?", "Trend neden tartıdan farklı?", "Makrolar ne?") cevaptan sonra "Bana göster" çipini alır
(`TUR_KONU`); "Beklenen yol" ve "Trend neden tartıdan farklı" için iki yeni bilgi konusu.

**Kıyafet.** "Ne giysem?" nereye diye sorar (İşe, Spora, Davete, Günlük); cevap kalıp ve rahatlık ipucu, beden çipleri. "Ne
giymeliyim", "Hangi beden alayım?", "Pantolonum bol geldi" beden motorunda; "Kilo verince beden ne zaman düşer?" beden takvimine.

**Zincirler ve hazır sorular.** Senaryo listesine üç zincir (Uygulamayı tanıma, Sohbetle haftalık menü, Ekran kavramları;
toplam 18). İki hazır soru kategorisi: "Sohbet ve plan" (16) ve "Uygulamayı tanı" (11), takipleri birbirine bağlı.

**Bilgi birikimi.** `js/mebraBilgiGunluk.js`: 61 yeni konu (mikro besinler, yaş grupları, mitler, pişirme, dışarıda yemek, spor,
kafein, alkolün kalorisi yargısız, gündelik yaşam); kaynaklı, sayılar sabitlerden.

**Testler.** `tests/mebra-sohbet.test.mjs` (kimlik, sohbet, akışlar, haftalık menünün güvenlik sınırları ve onayı, kayıt modu,
ekran ve tur, çıkmaz yok, güvenlik önce, derlem); derlem `tests/veri/mebra-121-derlem.mjs` (184 satır) ve
`tests/veri/mebra-122-derlem.mjs` (153 satır), her hedefte en az üç söyleyiş.
## 21. Hareket ve rehberli tur (dal `120/hareket`, ONAY BEKLİYOR)
- **Sohbet perdesi:** daire her karede topun o anki merkezinde açılır, kapanışta topla birlikte köşeye küçülüp topun
  içinde biter (`js/hareket.js` `perdeSur`). Panel topun içinden 1 px'lik daireyle görünür olur; ilk boyama basılma
  beklemesinde biter, uçuş ondan sonra başlar. Bitince satır içi kırpma kalkar.
- **Düşünme:** halka dönerken nefes alır (ölçek .94–1.1, 1,8 sn). **Cevap:** başka hareket yoksa küçük sevinç
  sıçraması (`SICRA`, 560 ms). Ciddi konularda yok.
- **Rehberli tur:** `window.dispatchEvent(new CustomEvent('kiloa:mebranTur', { detail: { ekran, adim } }))`;
  ekran `bugun | ogunler | ilerleme | olcum`, adim sıra ya da seçici parçası. Top köşeden balonun soluna yaylı yayla
  uçar (ölçek .8), hedef yumuşak kenarlı ışıkla açılır, arka plan kararır; Geri, İleri, Bitir, adım noktaları; Esc,
  Tab döngüsü, odak balonda, metin `aria-live`. Hedef yoksa adım atlanır (noktası gizlenir). Durum `rehber`; bekçi
  tur katmanı 8 sn içinde gelmezse topu köşeye alır. Adımlar `js/mebraTurAdim.js` (her metin ≤ 15 kelime).
- **Denetim:** `node tools/top-denetimi.mjs --yalniz kare,tur` her karede topu ölçer (kayıp, sıçrama, titreme, katman,
  perde dairesi topun dışında); hareket normal / azaltılmış, 412 / 360 px, gece / gün, CPU ×1 / ×4.

## 22. Eğitilmiş anlama ve kaynaklı bilgi (dal `claude/asistan-egitim`, ONAY BEKLİYOR)
Mebran'ın önüne küçük eğitilmiş bir anlama modeli, 436 yeni kaynaklı konu, geniş komut tanıma ve ayrı güvenlik katmanı kondu. Model yoksa bu belgedeki motor aynen çalışır. Yöntem, ölçüm, sınırlar ve eğitim adımları: [ASISTAN_EGITIM.md](ASISTAN_EGITIM.md). Uygulamanın elle yapılan bütün işleri sohbetten yönetilir: `js/mebraYonet.js`, liste ve kurallar ASISTAN_EGITIM.md §5.

## 23. Mutfak: ürün, tarif, menü ve yenilikler (dal `claude/mebran-urun-tarif`, ONAY BEKLİYOR)
Tek dosya: `js/mebraMutfak.js`; tek bağlantı noktası `js/mebraDiyalog.js` `karar()`. Güvenlik işareti olan cümlede çağrılmaz.

**Kural:** hiçbir ürün, tarif ya da menü modelde ezberde değildir. Her soru o anki veriden aranır (`foods.js`, `paketli.js`, `tarifler.js`, `yemekTarifleri.js`, `menuler.js`, `surumNotlari.js`). Yeni kayıt eğitim istemez.

| Konu | Örnek | Cevap |
|---|---|---|
| Ürün | "Çokonat kaç kalori", "proteini ne kadar", "100 gramı", "kaynağı ne" | Kayıttaki değer, porsiyonlar, kaynak. Tahmini değer "tahmini" diye yazılır; kayıtta olmayan değer ya da ürün uydurulmaz. |
| Tarif | "mercimek çorbası nasıl yapılır", "4 kişilik", "başla", "sıradaki", "bir önceki", "soğan yok", "ekle" | Ölçüler kişi sayısına göre çarpılır; öğüne ekleme onay kartıyla. |
| Eldeki malzeme | "evde yumurta domates var", "biber de var", "biber yok", "4 kişiyiz" | En çok üç tarif, eksik malzemesiyle; kalan kaloriye sığanlar önce. |
| Alerji | "yer fıstığı alerjim var, ne pişireyim" | O alerjen bütün öneri yollarından çıkar; sohbet boyunca hatırlanır, istenirse onayla kalıcı yazılır. |
| Menü | "hangi menüler var", "Ege sofrası menüsünde ne var" | Kişinin hedefine ölçekli; güne ekleme onayla. |
| Yenilik | "Yenilikler neler" | Son sürümün notları. |

Güvenlik denetimi: 3.834 sağlık cümlesi eski ve yeni kodda karşılaştırıldı; tek başına, tarif sürerken ve malzeme listesi açıkken acil ve kriz uyarılarından kaybolan yok. Deneme araçları: `tools/asistan-egitim/sor.mjs` (komut satırı), `tools/asistan-egitim/sohbet-ekran.mjs` (gerçek ekran). Test: `tests/mebra-mutfak.test.mjs` (6.826 besin, bütün tarifler ve menüler adıyla sorulur; araya konan yeni kayıt tanınmalıdır).

Bilinen eksikler: kaşık ölçüsü kayıtlı olmayan üründe gram sorulur; Big Mac gibi zincir ürünlerinin bir bölümü katalogda yoktur; keto gibi beslenme biçimleri tarif seçerken ayrı süzülmez.

### 23.1 Etkileşimli kutular
Kullanıcı (22 Aralık 22.18): "önceki kutucuk daha iyi, çokonat kaç kalori diye yazıldığında etkileşimli sohbet güzelmiş, ona benzer daha iyi çıktılar". Çizim `js/mebraKutu.js`, seçim `js/mebraKutuSec.js` (`kutuTak`, `js/mebra.js` tek satır), dil `UFUK.md`. Yazı bir iki cümle, sayıları kutu taşır.

| Kutu | Ne zaman | İçinde |
|---|---|---|
| `besin` | bir ürün ya da yemek, takip sorusu | görsel, büyük kalori ya da sorulan değer, dağılım şeridi, porsiyon seçici ve elle gram, günün kabına etkisi, Öğüne ekle → Kaydet → Geri al, daha hafif benzerleri |
| `besinler` | toplam, "en çok protein", "hangisini soruyorsun" | satırın kendisi çubuk; dokununca besin kutusu |
| `menuKart`, `menuler` | hazır menü ve listesi | öğünler kaloriye göre dolan satır, açılınca yemekler; bugüne ekleme onay kartıyla |
| `hafta` | haftalık özet, adım, protein, su geçmişi | yedi sütun, Kalori / Protein / Adım / Su; güne dokununca o gün büyük yazılır |
| `gunOgun` | "bugün / dün ne yedim" | öğünler ve yemekleri |
| `tarif`, `karsilastir` | önceden vardı | tarife sıra numarası ve eksik malzeme; karşılaştırmaya görsel ve dokununca besin kutusu |

Su, kalori halkası, tartı, tarif ayrıntısı ve pişirme kartları olduğu gibi kaldı. Acil, kriz, yeme sinyali ve sağlık cevabına kutu takılmaz. Gebelikte kalori etkisi ve "daha hafif" gösterilmez. Testler: `tests/mebra-mutfak.test.mjs` (soru → kutu çizelgesi), `tests/mebra-kutu-tarayici.test.mjs`.

**Görseller ölçülerek ortalanır (22 Aralık 23.04, kullanıcı: "Görseller kaymış").** Menü kutusundaki tabaklar 17 piksel aşağı kaymış ve kesilmişti: `.mb-tarif img` kuralı (118 piksel yükseklik, 1,2 büyütme) küçük dairelere de iniyordu. Kural ayrıldı; ayrıca `ortala()` (`js/mebraKutu.js`) görselin dolu alanını ölçüp merkezini kabın merkezine getirir, yuvarlak kapta daireye, köşelide kaba oturtur. Yeni bir kutuda görsel koyarken `foto()` ya da `tarifFoto()` kullan, elle `<img>` ölçme. `tests/mebra-kutu-tarayici.test.mjs` 320 pikselde kayma, taşma, kesilme ve doluluğu ölçer; kenar boşluğu en bozuk 60 dosyayı da dener.

### 23.2 Resimli cevaplar (dal `claude/mebran-gorsel`, 23 Aralık, ONAY BEKLİYOR)
Kullanıcı (23 Aralık): "Çıktılarında görsellikte olsun düz yazı yerine", "Cola zero içinde cevap verebilsin normal cola ile farklarını anlatsın". Çizim `js/mebraKutuGorsel.js`, seçim `js/mebraKutuSec.js` (`gorselKutu`), yiyecek sırası `js/mebraOgut.js`, içecekler `js/mebraIcecek.js`. Kutu söyleyişe değil cevabın konusuna bakar (`danismaKonu`, `dn.gorK`).

| Kutu | Ne zaman | İçinde |
|---|---|---|
| `ogut` | düğün, misafir, mangal, iftar, dönerci, protein kaynağı | Ye / Azalt / Geç sıraları, yiyeceğin resmi; dokununca besin kutusu |
| `yiyecek` | gece açlığı, tatlı isteği, ara öğün, kahvaltı | resimden seçilir, toplam hesaplanır, öğüne eklenir |
| `plan` | "yarın için menü", "haftalık yemek listesi" | gün sekmeleri, öğün değiştirme, tarifi açma |
| `seri`, `kiloHafta` | uyku, nabız, son ayın kilosu | sütunlar ve ortalama çizgisi; dört haftanın ortalaması |
| `program`, `spor` | haftalık program; hareket ve hazır antrenman | hareketin resmi, numaralı adımlar, tekrar sayısı |
| `icecek` | zero, light, şekersiz ve şekerlisi (dokuz çift) | bir kutudaki kalori, küp küp şeker, tatlandırıcı, kafein, fenilalanin uyarısı; kolada Zero / Light geçişi |

Kurallar:
- Üzüntü, hastalık, ağrı, acil ve kriz cevapları yazı kalır. Grafik yalnız kayıttan çizilir; kayıt azsa çıkmaz.
- Kutuda gösterilen yiyecek cevabın metninde geçer. Ye / Azalt / Geç sırası elle yazılır (`SIRA`); bilgi bankasında o cevap değişirse sıra da gözden geçirilir.
- Kutu varken ekranda kısa yazı durur, kalanı "Ayrıntısı" satırındadır. Tam metin ekran okuyucuda kalır.
- İçecekte kalori ve şeker ürün kaydındandır. Tatlandırıcı ve kafein yalnız üreticinin Türkiye sayfasında yazıyorsa gösterilir, yoksa "kaydımda yok" denir. Kaynaklar `js/mebraIcecek.js` başında. Türkiye'deki kola zeroda aspartam yok, lightta var; tarif değişirse orası güncellenir.
- Eldeki malzemede hepsini kullanan tarif önde gelir, kullanılmayan malzeme kartta yazar, aynı tabak görseli bir öneride iki kez çıkmaz.
- Spor kutusunun listesi ve resimleri `claude/spor-anlatim` dalından gelir; o dosyalar yoksa kutu çıkmaz, yazı ve düğme kalır.

Testler: `tests/mebra-gorsel.test.mjs` (soru ve kutu çizelgesi), `tests/mebra-kutu-tarayici.test.mjs` (320 piksel, iki tema, yüzde 130 yazı: taşma, kesilme, üst üste binme, görsel ortalama, 44 piksel dokunma alanı). Görüntüler: `docs/tasarim/onay/mebran-mutfak/resimli-*.jpg`.
