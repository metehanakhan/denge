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
- **İpucu balonu:** gerçek veriden kısa öneriler gösterir ("Kahvaltını yazmayı unutma"); cümleler 6,5 saniyede bir döner
  ve liste bitince balon kaybolur. Günlük sayı ve aralık `IPUCU_GUN` / `IPUCU_ARA_DK` ile sınırlıdır. Kapatılabilir
  (`s.mebra.ipucuKapali`).
- Kaynak: `js/mebraTop.js`.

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
| `ipucu`, `ipucuKapali` | İpucu balonunun günü ve kapalı olup olmadığı |
| `ozetKapali` | Karşılama özetleri kapalı mı |
| `tercih` | `{ sev: [], sevme: [] }`; tarif anahtarları, her biri en çok 40 |
| `ilk` | İlk karşılamanın günü (ilk kez açılışta tanışma cümlesi) |
| `hedefKiyafet` | 1.17: `{ tur, beden, marka, tablo, tarih }` (hedef kıyafet; §10) |
| `kutlanan` | 1.17: `{ [an]: { m: gün, t: gün } }`; kutlama anı Mebra'da (m) ve topta (t) bir kez (en çok 80 an) |

Ruh hâli `s.mebra` altında değil, günün kaydındadır: `gunler[a].ruh = { d: 'harika'|'iyi'|'idare'|'yorgun'|'keyifsiz', saat }`
(seriyi ve kayıt gününü etkilemez).
| `ders` (1.17) | Görülen mini derslerin numaraları, en son görülen sonda; en çok 15 sayı |

Sohbet bağlamında (`sohbet.baglam`) ayrıca son önerinin gerekçe kaydı (`neden`) ve son dersin numarası (`ders`)
tutulur. Mesajlar da kendi gerekçesini (`neden`), "Neden?" açıldı mı (`nedenAcik`), dışarıda seçimi (`w.secilen`) ve
ders kartı açık mı (`w.acik`) bilgisini taşır.

Hepsi uygulama verisinin içindedir; yedekle birlikte gider ve geri gelir. Büyük veri tutulmaz.

## 8. Dosyalar ve testler

- Motor: `js/mebra.js` (niyetler, cevaplar, bağlam). Tarif: `js/mebraTarif.js`. Menü, malzeme ve alışveriş:
  `js/mebraMenu.js`. Dışarıda yemek: `js/mebraDisarida.js`. Mini dersler: `js/mebraDers.js` (metinler
  `js/dersler.js`'ten). Arayüz: `js/mebraEkran.js`, `js/mebraKart.js`, `js/mebraTop.js`. Ad: `js/asistanAd.js`.
- Testler: `tests/mebra.test.mjs`, `tests/mebra-menu.test.mjs`, `tests/mebra-yemek.test.mjs` (1.17: dışarıda,
  "Neden?", mini dersler), `tests/yemek-onbellek.test.mjs`.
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

## 11. Sağlık bilgisi (dal `118/saglik`, ONAY BEKLİYOR)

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
