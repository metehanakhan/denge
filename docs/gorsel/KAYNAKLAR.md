# Fotoğraf kaynakları ve lisanslar (G penceresi)

Kural: `docs/besin/KOC_PAKETI.md` §5.2. Yalnız Unsplash (ücretsiz "Unsplash License", Unsplash+ değil), Pexels (Pexels License) ve Wikimedia Commons'ta CC0 ya da kamu malı fotoğraflar. Google Görseller, tarif siteleri, Instagram, Pinterest ve lisansı belirsiz hiçbir şey kullanılmaz.

- **Pexels License** (https://www.pexels.com/license/): ücretsiz kullanım, atıf zorunlu değil, düzenlemeye (kırpma, dekupe, renk) izin verir. Fotoğrafı değiştirmeden satmak ya da tanınabilir kişiyi kötü gösterecek biçimde kullanmak yasak; bizim kullanımımız bunlara girmez.
- Fotoğraflar indirildi ve uygulamanın içine kondu; Pexels/Unsplash API'siyle canlı çekme yok.
- Kaynak dosyalar (`gorsel-kaynak/`, 3200 px) depoya girmez. `tools/gorsel-hazirla.py` yoksa aşağıdaki adresten yeniden indirir ve aynı çıktıyı üretir.
- Uygulamadaki dosyalar işlenmiş hâlidir: tabak dekupesi, ortak ölçek ve gölge, hafif parlaklık ve beyaz dengesi eşitlemesi. Yemeğin içeriği değiştirilmedi.
- Lisans koşulları zamanla değişebildiği için indirme tarihi tutulur.

## Pilot (G2), indirme tarihi 6 Aralık 2026

| Dosya | Yemek (`foods.js` id) | Kaynak sayfa | Fotoğrafçı | Lisans | Özgün boyut | Not |
|---|---|---|---|---|---|---|
| `img/yemek/sutlac.webp` | Sütlaç (`sutlac`) | https://www.pexels.com/photo/delicious-baked-rice-pudding-dessert-top-view-39806860/ | Cafer Caner Şavli | Pexels License | 6000×4000 | Fırın sütlaç, toprak kâsede; tabak hafif eğik çekildiği için daire kenarın biraz içinden |

Notlar:
- **Uygulamadan çıkarılanlar (G2b, koordinatör "eşleşmiyor"):** baklava (cevizli; https://www.pexels.com/photo/pastry-dessert-with-syrup-on-white-ceramic-plate-8635161/, Stefan Lakic) ve zeytinyağlı taze fasulye (https://www.pexels.com/photo/pasta-dish-with-asparagus-16497892/, Kübra Doğu). Dosyalar silindi; bkz. `EKSIK.md`.
- **Çiğ köfte:** Aramada bulunan https://www.pexels.com/photo/traditional-turkish-cig-kofte-platter-with-garnish-38163965/ (Gözde Z., Pexels License) mercimek köftesine çok benziyor ama fotoğrafçı çiğ köfte diyor. Eşleşme kuralı yüzünden mercimek köftesine konmadı; G4'te `cig-kofte` için kullanılacak.

## G4 parti 1, indirme tarihi 6 Aralık 2026

Hepsi Pexels License; kaynak sayfa adresleri açılıp "Free Stock Photo / Ücretsiz Stok Fotoğraf" başlığı görüldü. Başlıklar Pexels'in kendi (çoğu otomatik) başlığıdır; eşleşme fotoğrafa bakılarak yapıldı.

| Dosya | Yemek (`foods.js` id) | Kaynak sayfa | Fotoğrafçı | Lisans | Not |
|---|---|---|---|---|---|

## G4 parti 2, indirme tarihi 6 Aralık 2026

Hepsi Pexels License. Elenenler: tavuk şiş adayı (25856528, başlığı "chicken rolls": börek), trileçe adayı (26341195, sıradan kek), sade omlet adayı (15481458, başlığı "pancake"), peynirli omlet (5840304, tabak kadraj dışında).

| Dosya | Yemek (`foods.js` id) | Kaynak sayfa | Fotoğrafçı | Lisans | Not |
|---|---|---|---|---|---|
| `img/yemek/kurabiye.webp` | `kurabiye` | https://www.pexels.com/photo/chocolate-chips-cookies-on-a-glass-plate-8189338/ | Judy Lai | Pexels License | Cam tabakta çikolatalı kurabiyeler, tam üstten |

## G4 parti 3, indirme tarihi 6 Aralık 2026

Hepsi Pexels License. Elenen: kumpir (40747414, tahtada oval; daire kesimle bozuluyor).

| Dosya | Yemek (`foods.js` id) | Kaynak sayfa | Fotoğrafçı | Lisans | Not |
|---|---|---|---|---|---|

## G4 parti 4, indirme tarihi 6 Aralık 2026

Tatlılar ve çorbalar Türkçe adlarla tarandı (aşure, irmik helvası, tulumba, şekerpare, revani, kazandibi, ezogelin, yoğurt çorbası). Eşleşen ve tam üstten tabakta olan yalnız tulumba; diğerleri eğik, çoklu kapta ya da başlığı belirsiz.

| Dosya | Yemek (`foods.js` id) | Kaynak sayfa | Fotoğrafçı | Lisans | Not |
|---|---|---|---|---|---|

## G4 parti 5, indirme tarihi 6 Aralık 2026

Yeni aramalar: dolma, çoban salata, köfte, nohut, ızgara sebze, börek, gözleme, pide. Biber dolma (28584242) eğik çekildiği, nohut (9287039) kâsesi kadraj dışına taştığı, bulgur pilavı (35578778) 45° olduğu için elendi.

| Dosya | Yemek (`foods.js` id) | Kaynak sayfa | Fotoğrafçı | Lisans | Not |
|---|---|---|---|---|---|

## G4 parti 6, indirme tarihi 6 Aralık 2026 (Wikimedia Commons)

Kullanıcı kararı (6 Aralık gece): birebir fotoğraf Pexels'te yoksa Wikimedia Commons'tan CC BY / CC BY-SA ya da kamu malı fotoğraf alınır. Atıf koşulu: fotoğrafçı ve lisans kapakta (silik yazı) ve Hakkında > Fotoğraf kaynakları sayfasında yazılır. Uyarlama: yalnız kırpma, ölçek, beyaz dengesi ve parlaklık; tabak ortak zemine alındı. CC BY-SA uyarlamalar aynı lisansla paylaşılır.

| Dosya | Yemek (`foods.js` id) | Kaynak sayfa | Fotoğrafçı | Lisans | Not |
|---|---|---|---|---|---|
| `img/yemek/yulaf-muzlu-cevizli.webp` | `yulaf-muzlu-cevizli` (hafif tarif "Muzlu cevizli yulaf lapası") | https://www.pexels.com/photo/flat-lay-photography-of-delicious-oatmeal-on-white-ceramic-bowl-7655885/ | Cup of Couple | Pexels License | Muz, ceviz ve yaban mersini; tam üstten, kâse kadrajda tam (18 Aralık, 1.20.1 ad ve görsel uyumu) |

## G4 parti 7: salatalar ve mezeler, indirme tarihi 7 Aralık 2026

Kullanıcı isteğiyle 12 salata kaydı eklendi (tarif ve değer: yemekTarifleri.js). Pexels'te tam üstten, tabağı bütün adaylar seçildi; eğik, köşeli ya da kadraj dışı kaplı olanlar (nohut, mercimek, patates, makarna salatası; haydari, piyaz, börülce, acılı ezme) şimdilik tabak çiziminde.

| Dosya | Yemek (`foods.js` id) | Kaynak sayfa | Fotoğrafçı | Lisans | Not |
|---|---|---|---|---|---|
| `img/yemek/kinoa-salatasi.webp` | `kinoa-salatasi` | https://www.pexels.com/photo/healthy-quinoa-salad-with-chickpeas-on-wooden-table-38499046/ | Mohammed-Ali Hamadache | Pexels License | temsilî: fotoğrafta nohutlu ve peynirli |

## G4 parti 9: et ve balık (tabakta), indirme tarihi 7 Aralık 2026

| Dosya | Kayıt (`foods.js` id) | Kaynak sayfa | Fotoğrafçı | Lisans | Not |
|---|---|---|---|---|---|

## G4 parti 10: son tur (Pexels, İngilizce adlarla), indirme tarihi 7 Aralık 2026

| Dosya | Yemek (`foods.js` id) | Kaynak sayfa | Fotoğrafçı | Lisans | Not |
|---|---|---|---|---|---|

## G4 parti 11, indirme tarihi 7 Aralık 2026

| Dosya | Yemek (`foods.js` id) | Kaynak sayfa | Fotoğrafçı | Lisans | Not |
|---|---|---|---|---|---|
| `img/yemek/makarna-salatasi.webp` | `makarna-salatasi` | https://www.pexels.com/photo/tuna-salad-on-white-bowl-6896393/ | Eiliv Aceron | Pexels License | Kâsede ton balıklı makarna salatası, tam üstten |

## G4 parti 13, indirme tarihi 7 Aralık 2026

| Dosya | Yemek (`foods.js` id) | Kaynak sayfa | Fotoğrafçı | Lisans | Not |
|---|---|---|---|---|---|

## G4 parti 17: son dört kayıt, indirme tarihi 7 Aralık 2026

Pexels ve Unsplash'ta yeni sorgularla, Wikimedia Commons'ta İngilizce, Fransızca, Almanca ve Balkan adlarıyla arandı. Pinterest yalnız iz sürmek için düşünüldü; lisanssız olduğu için oradan fotoğraf alınmadı. Hardal ve kaymak ürün setinde (aşağıdaki "Ürün seti" tablosu): ikisinde de büyük fotoğraftaki kâse kırpıldı, hardalın eğik çekimi dikeyde esnetildi.

| Dosya | Yemek (`foods.js` id) | Kaynak sayfa | Fotoğrafçı | Lisans | Not |
|---|---|---|---|---|---|

## Temsilî paylaşım (6 Aralık gece, kullanıcı kararı: benzer yemek, temsilî)

Birebir fotoğrafı olmayan yemek, görünüşü çok yakın bir yemeğin fotoğrafını "temsilî" etiketle paylaşır (`yemekGorsel.js` `dosya` alanı); künye o fotoğrafın satırındadır.

| Kayıt | Paylaşılan fotoğraf | Fark |
|---|---|---|
| `cheeseburger` | `hamburger` fotoğrafı | fotoğrafta peynir yok |
| `kuru-fasulye-etli` | `kuru-fasulye` fotoğrafı | fotoğrafta et görünmüyor |
| `tost-kasarli` | `tost-karisik` fotoğrafı | fotoğraf karışık tost |
| `durum-tavuk-sis` | `durum-doner-tavuk` fotoğrafı | fotoğraf döner dürüm |
| `ezogelin` | `mercimek-corbasi` fotoğrafı | ezogelin bulgurlu ve naneli |
| `sut-yarim-yagli` | `sut-tam-yagli` fotoğrafı | aynı görünüş |
| `sut-yagsiz` | `sut-tam-yagli` fotoğrafı | aynı görünüş |
| `yogurt-light` | `yogurt-tam-yagli` fotoğrafı | aynı görünüş |
| `beyaz-peynir-light` | `beyaz-peynir` fotoğrafı | aynı görünüş |
| `lor-yagsiz` | `lor-peyniri` fotoğrafı | aynı görünüş |
| `yumurta-beyazi` | `haslanmis-yumurta` fotoğrafı | fotoğrafta bütün yumurta |
| `ayran` | `kefir` fotoğrafı | bardakta beyaz içecek |
| `ayran-light` | `kefir` fotoğrafı | bardakta beyaz içecek |
| `cay-sekerli` | `cay-sekersiz` fotoğrafı | aynı görünüş |
| `turk-kahvesi-sekerli` | `turk-kahvesi-sade` fotoğrafı | aynı görünüş |
| `latte-yagsiz` | `latte` fotoğrafı | aynı görünüş |
| `kola-zero` | `kola` fotoğrafı | aynı görünüş |
| `pogaca-peynirli` | `pogaca-sade` fotoğrafı | fotoğrafta sade poğaça |
| `portakal-suyu` | `meyve-suyu` fotoğrafı | fotoğrafta sarı meyve suyu |
| `ton-baligi-zeytinyagli` | `ton-baligi-suda` fotoğrafı | aynı görünüş |
| `kiymali-borek` | `ispanakli-borek` fotoğrafı | aynı görünüş |
| `patatesli-borek` | `ispanakli-borek` fotoğrafı | aynı görünüş |
| `tavuk-burger` | `hamburger` fotoğrafı | aynı görünüş |
| `islak-hamburger` | `hamburger` fotoğrafı | aynı görünüş |
| `cig-kofte-durum` | `cig-kofte` fotoğrafı | aynı görünüş |
| `tantuni` | `durum-doner-tavuk` fotoğrafı | aynı görünüş |
| `simit-tost` | `simit` fotoğrafı | aynı görünüş |
| `nohut-haslanmis` | `nohut-cig` fotoğrafı | kâsede nohut |
| `kuru-fasulye-haslanmis` | `kuru-fasulye` fotoğrafı | kuru fasulye yemeği |
| `tam-bugday-unu` | `bugday-unu` fotoğrafı | beyaz un |
| `misir-nisastasi` | `bugday-unu` fotoğrafı | beyaz un |
| `makarna-sade` | `makarna-salcali` fotoğrafı | salçalı makarna |
| `makarna-tam-bugday` | `makarna-salcali` fotoğrafı | salçalı makarna |
| `patlamis-misir-sade` | `patlamis-misir` fotoğrafı | aynı görünüş |
| `taze-fasulye-haslanmis` | `taze-fasulye-cig` fotoğrafı | fotoğrafta çiğ taze fasulye |
| `durum-doner-et` | `durum-doner-tavuk` fotoğrafı | fotoğrafta tavuk dürüm |
| `tavuk-but-derili` | `tavuk-but-izgara` fotoğrafı | fotoğrafta ızgara tavuk |
| `tavuk-pirzola` | `tavuk-but-izgara` fotoğrafı | fotoğrafta ızgara tavuk |
| `margarin` | `tereyagi` fotoğrafı | fotoğrafta tereyağı |
| `proteinli-sut` | `sut-tam-yagli` fotoğrafı | fotoğrafta süt |
| `suzme-yogurt` | `yogurt-tam-yagli` fotoğrafı | fotoğrafta kâsede yoğurt |
| `suzme-yogurt-yagsiz` | `yogurt-tam-yagli` fotoğrafı | fotoğrafta kâsede yoğurt |
| `hamsi-izgara` | `hamsi-tava` fotoğrafı | fotoğrafta tava hamsi |
| `dondurma-meyveli` | `dondurma` fotoğrafı | fotoğrafta ahududulu dondurma |
| `leblebi-tuzlu` | `leblebi` fotoğrafı | fotoğrafta sade leblebi |
| `dana-kiyma-yagsiz` | `dana-kiyma` fotoğrafı | fotoğrafta orta yağlı kıyma |
| `krem-peynir-light` | `krem-peynir` fotoğrafı | fotoğrafta krem peynir |
| `kinoa` | `kinoa-salatasi` fotoğrafı | fotoğrafta kinoa salatası |
| `cikolatali-bar` | `protein-bar` fotoğrafı | fotoğrafta protein bar |
| `doner-et` | `pilav-ustu-doner` fotoğrafı | fotoğrafta pilav üstü döner |
| `uskumru-izgara` | `alabalik-izgara` fotoğrafı | fotoğrafta ızgara balık |
| `palamut-izgara` | `alabalik-izgara` fotoğrafı | fotoğrafta ızgara balık |
| `tavuk-gogsu-izgara` | `tavuk-but-izgara` fotoğrafı | fotoğrafta ızgara tavuk |
| `tulum-peyniri` | `beyaz-peynir` fotoğrafı | fotoğrafta beyaz peynir |
| `kiymali-patates` | `kiymali-bezelye` fotoğrafı | fotoğrafta bezelyeli ve patatesli kıymalı yemek |
| `eriste` | `makarna-salcali` fotoğrafı | fotoğrafta salçalı makarna |
| `etli-nohut` | `nohut-yemegi` fotoğrafı | fotoğrafta nohut yemeği |
| `semizotu-salatasi` | `cacik` fotoğrafı | fotoğrafta cacık |
| `kavurma` | `et-sote` fotoğrafı | fotoğrafta et sote |
| `karniyarik` | `imam-bayildi` fotoğrafı | fotoğrafta domatesli közlenmiş patlıcan |
| `gozleme-patatesli` | `gozleme-peynirli` fotoğrafı | fotoğrafta peynirli gözleme |
| `gozleme-ispanakli` | `gozleme-peynirli` fotoğrafı | fotoğrafta peynirli gözleme |
| `yufka` | `lavas` fotoğrafı | fotoğrafta tabakta lavaş |
| `kelle-paca` | `haslama-et` fotoğrafı | fotoğrafta etli et suyu çorbası |
| `kaju` | `karisik-kuruyemis` fotoğrafı | fotoğrafta karışık kuruyemiş |
| `hindi-gogsu` | `hindi-fume` fotoğrafı | fotoğrafta dilimli füme et |
| `labne` | `haydari` fotoğrafı | fotoğrafta naneli süzme yoğurt |
| `kasar-light` | `kasar-peyniri` fotoğrafı | fotoğrafta sarı peynir |
| `proteinli-puding` | `puding` fotoğrafı | fotoğrafta çikolatalı puding |
| `pide-kasarli` | `pide-kiymali` fotoğrafı | fotoğrafta kıymalı pide |
| `mayonez-light` | `mayonez` fotoğrafı | fotoğrafta mayonez |
| `kofte-ekmek` | `balik-ekmek` fotoğrafı | fotoğrafta ekmek arası balık |
| `yarim-ekmek-doner` | `balik-ekmek` fotoğrafı | fotoğrafta ekmek arası balık |
| `tahin-pekmez` | `pekmez` fotoğrafı | fotoğrafta pekmez |
| `nar-eksisi` | `pekmez` fotoğrafı | fotoğrafta koyu şurup |
| `tavuk-but-cig` | `tavuk-gogsu-cig` fotoğrafı | fotoğrafta çiğ tavuk göğsü |
| `dana-kusbasi-cig` | `dana-kiyma-cig` fotoğrafı | fotoğrafta çiğ kıyma |
| `barbunya-cig` | `kuru-fasulye-cig` fotoğrafı | fotoğrafta kuru fasulye |
| `somon-fume` | `somon-izgara` fotoğrafı | fotoğrafta ızgara somon |
| `kokorec` | `balik-ekmek` fotoğrafı | fotoğrafta ekmek arası balık |
| `iskender` | `pilav-ustu-doner` fotoğrafı | fotoğrafta pilav üstü döner |
| `krema` | `yogurt-tam-yagli` fotoğrafı | fotoğrafta kâsede yoğurt |
| `tahin` | `fistik-ezmesi` fotoğrafı | fotoğrafta fıstık ezmesi |
| `semizotu` | `roka` fotoğrafı | fotoğrafta roka |
| `zeytinyagli-kabak` | `zeytinyagli-pirasa` fotoğrafı | fotoğrafta zeytinyağlı pırasa |
| `gazoz` | `meyveli-soda` fotoğrafı | fotoğrafta meyveli soda |
| `tavuk-gogsu-haslama` | `tavuklu-salata` fotoğrafı | fotoğrafta tavuklu salata |

## Ürün seti (tek ürünler), indirme tarihi 7 Aralık 2026

Ekmek, meyve, peynir, içecek gibi tabakta servis edilmeyen kayıtlar malzeme setiyle aynı dilde: arka planı silinmiş ürün, ortada, ortak gölge, uygulamanın zemininde (`tools/urun-hazirla.py`). Malzeme setinden gelenler aynı fotoğraftır. Wikimedia Commons kaynaklılar satırdaki CC lisansıyla; uyarlama yalnız dekupe, ölçek ve gölge (CC BY-SA olanlar aynı lisansla).

| Dosya | Kayıt (`foods.js` id) | Kaynak sayfa | Fotoğrafçı | Lisans | Not |
|---|---|---|---|---|---|
| `img/yemek/sogan.webp` | `sogan` | https://www.pexels.com/photo/food-vegetables-cooking-onions-12296935/ | Paul Seling | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/domates.webp` | `domates` | https://www.pexels.com/photo/closeup-of-one-tomato-on-the-vine-15143967/ | Frank Schrader | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/zeytinyagi.webp` | `zeytinyagi` | https://www.pexels.com/photo/photo-of-olives-on-a-bowl-4109912/ | Polina Tankilevitch | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/tuz.webp` | `tuz` | https://www.pexels.com/photo/wooden-brush-with-bowl-of-salt-on-shabby-surface-6621190/ | Monstera Production | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/limon-suyu.webp` | `limon-suyu` | https://www.pexels.com/photo/fresh-lemons-on-white-background-34543890/ | Yiğit Can Özay | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/bugday-unu.webp` | `bugday-unu` | https://www.pexels.com/photo/a-bowl-of-flour-on-the-table-7110178/ | Tara Winstead | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/yesil-biber.webp` | `yesil-biber` | https://www.pexels.com/photo/green-chili-pepper-20088835/ | Munawar Hussain | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/sarimsak.webp` | `sarimsak` | https://www.pexels.com/photo/close-up-shot-of-a-garlic-5973583/ | Татьяна Довгополик | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/maydanoz.webp` | `maydanoz` | https://www.pexels.com/photo/close-up-photo-of-parsley-4113888/ | alleksana | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/patates-cig.webp` | `patates-cig` | https://www.pexels.com/photo/close-up-of-potatoes-on-a-black-surface-11037935/ | Bruno Scramgnon | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/patlican-cig.webp` | `patlican-cig` | https://www.pexels.com/photo/white-and-purple-eggplant-1340856/ | Burak The Weekender | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/salatalik.webp` | `salatalik` | https://www.pexels.com/photo/green-cucumber-on-white-surface-4203056/ | kaboompics | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/kabak.webp` | `kabak` | https://www.pexels.com/photo/three-white-squash-are-sitting-on-a-white-surface-26926784/ | Rahime Gül | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/kirmizi-biber.webp` | `kirmizi-biber` | https://www.pexels.com/photo/wet-red-bell-pepper-9573478/ | Екатерина | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/seker.webp` | `seker` | https://www.pexels.com/photo/close-up-of-sugar-crystals-in-a-white-bowl-37105582/ | Irma Sjachlan | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/pirinc-cig.webp` | `pirinc-cig` | https://www.pexels.com/photo/bowl-of-raw-rice-on-a-white-background-31555433/ | Waskyria Miranda | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/yogurt-tam-yagli.webp` | `yogurt-tam-yagli` | https://www.pexels.com/photo/yogurt-on-a-clay-bowl-with-mint-leaves-5191723/ | mustafa türkeri | Pexels License | malzeme setiyle aynı fotoğraf; arkadaki peçete silindi (tools/urun-parca-sil.py) |
| `img/yemek/havuc.webp` | `havuc` | https://www.pexels.com/photo/bunch-of-carrots-on-white-table-6740693/ | Dziana Hasanbekava | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/marul.webp` | `marul` | https://www.pexels.com/photo/fresh-green-lettuce-in-a-white-square-bowl-11287049/ | This Life's Illusions | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/dereotu.webp` | `dereotu` | https://www.pexels.com/photo/green-vegetable-on-white-surface-8599714/ | Polina Tankilevitch | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/ceviz.webp` | `ceviz` | https://www.pexels.com/photo/brown-nuts-on-the-bowl-6958720/ | kaboompics | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/nohut-cig.webp` | `nohut-cig` | https://www.pexels.com/photo/chickpeas-in-a-bowl-7090130/ | Paula Berken | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/mantar.webp` | `mantar` | https://www.pexels.com/photo/mushrooms-in-clear-glass-bowl-5950414/ | alleksana | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/ispanak-cig.webp` | `ispanak-cig` | https://www.pexels.com/photo/spinach-leaves-on-a-gray-surface-4506881/ | Bogdan Krupin | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/kirmizi-mercimek-cig.webp` | `kirmizi-mercimek-cig` | https://www.pexels.com/photo/red-lentils-in-white-ceramic-bowl-8108209/ | MART PRODUCTION | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/makarna-cig.webp` | `makarna-cig` | https://www.pexels.com/photo/uncooked-spaghetti-noodles-on-white-surface-4518806/ | Polina Tankilevitch | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/pirinc-haslanmis.webp` | `pirinc-haslanmis` | https://www.pexels.com/photo/a-bowl-of-cooked-rice-8923092/ | Robert Moutongoh | Pexels License | Kâsede haşlanmış pirinç, tam üstten |
| `img/yemek/elma.webp` | `elma` | https://www.pexels.com/photo/red-and-orange-apple-fruit-102104/ | mali maeder | Pexels License | Elma, tek ürün |
| `img/yemek/muz.webp` | `muz` | https://www.pexels.com/photo/banana-on-white-background-19811296/ | wutthichai charoenburi | Pexels License | Muz, tek ürün |
| `img/yemek/portakal.webp` | `portakal` | https://www.pexels.com/photo/orange-fruit-on-a-white-table-7214901/ | Hanna Pad | Pexels License | Portakal, tek ürün |
| `img/yemek/mandalina.webp` | `mandalina` | https://www.pexels.com/photo/stack-of-fresh-mandarins-on-white-background-36547518/ | Daniel Lee | Pexels License | Mandalina, tek ürün |
| `img/yemek/greyfurt.webp` | `greyfurt` | https://www.pexels.com/photo/close-up-photo-of-a-grapefruit-7557003/ | Liana Horodetska | Pexels License | Greyfurt, tek ürün |
| `img/yemek/karpuz.webp` | `karpuz` | https://www.pexels.com/photo/top-view-photo-of-sliced-watermelons-3429784/ | Rodion Kutsaiev | Pexels License | Karpuz, tek ürün |
| `img/yemek/kavun.webp` | `kavun` | https://www.pexels.com/photo/photo-of-sliced-melon-4038747/ | kaboompics | Pexels License | Kavun, tek ürün |
| `img/yemek/uzum.webp` | `uzum` | https://www.pexels.com/photo/green-grapes-on-white-surface-3987386/ | ready made | Pexels License | Üzüm, tek ürün |
| `img/yemek/cilek.webp` | `cilek` | https://www.pexels.com/photo/photo-of-strawberries-4038801/ | kaboompics | Pexels License | Çilek, tek ürün |
| `img/yemek/kiraz.webp` | `kiraz` | https://www.pexels.com/photo/red-cherry-fruit-109274/ | Lisa Fotios | Pexels License | Kiraz, tek ürün |
| `img/yemek/visne.webp` | `visne` | https://www.pexels.com/photo/cherries-in-white-bowl-on-wicker-tray-12358523/ | Veronika Kozlova | Pexels License | temsilî: fotoğrafta kiraz |
| `img/yemek/armut.webp` | `armut` | https://www.pexels.com/photo/three-fresh-pears-with-brown-stems-7636169/ | Evgeniy Alekseyev | Pexels License | Armut, tek ürün |
| `img/yemek/incir.webp` | `incir` | https://www.pexels.com/photo/close-up-photo-of-figs-5475169/ | Tijana Drndarski | Pexels License | İncir (taze), tek ürün |
| `img/yemek/kayisi.webp` | `kayisi` | https://www.pexels.com/photo/fresh-ripe-apricots-served-on-table-with-white-flowers-4397722/ | kaboompics | Pexels License | Kayısı (taze), tek ürün |
| `img/yemek/erik.webp` | `erik` | https://www.pexels.com/photo/photo-of-plums-in-a-white-bowl-4828583/ | Polina Tankilevitch | Pexels License | Erik, tek ürün |
| `img/yemek/kivi.webp` | `kivi` | https://www.pexels.com/photo/brown-round-kiwi-fruits-on-white-surface-6411505/ | César Guel | Pexels License | Kivi, tek ürün |
| `img/yemek/nar.webp` | `nar` | https://www.pexels.com/photo/pomegranate-on-white-surface-7156059/ | Gustavo Fring | Pexels License | Nar, tek ürün |
| `img/yemek/hurma.webp` | `hurma` | https://www.pexels.com/photo/dates-in-a-glass-20632754/ | Ebru DOĞAN | Pexels License | Hurma, tek ürün |
| `img/yemek/kuru-incir.webp` | `kuru-incir` | https://www.pexels.com/photo/stack-of-dried-figs-on-wooden-surface-39059584/ | Vural Yavas | Pexels License | Kuru incir, tek ürün |
| `img/yemek/findik.webp` | `findik` | https://www.pexels.com/photo/hazelnut-seeds-in-close-up-shot-5425021/ | Engin Akyurt | Pexels License | Fındık, tek ürün |
| `img/yemek/badem.webp` | `badem` | https://www.pexels.com/photo/almonds-on-white-surface-3939170/ | Gantas Vaičiulėnas | Pexels License | Badem, tek ürün |
| `img/yemek/antep-fistigi.webp` | `antep-fistigi` | https://www.pexels.com/photo/pistachios-1799307/ | paul wence | Pexels License | Antep fıstığı (kavrulmuş, tuzlu), tek ürün |
| `img/yemek/karisik-kuruyemis.webp` | `karisik-kuruyemis` | https://www.pexels.com/photo/assorted-mixed-nuts-in-clear-bowl-on-white-background-38727565/ | Ilona Jurtschenko-Roelofs | Pexels License | Karışık kuruyemiş, tek ürün |
| `img/yemek/kabak-cekirdegi.webp` | `kabak-cekirdegi` | https://www.pexels.com/photo/roasted-pumpkin-seeds-7420424/ | Vie Studio | Pexels License | Kabak çekirdeği (içi), tek ürün |
| `img/yemek/cips.webp` | `cips` | https://www.pexels.com/photo/potato-chips-479628/ | icon0 com | Pexels License | Patates cipsi, tek ürün |
| `img/yemek/biskuvi.webp` | `biskuvi` | https://www.pexels.com/photo/star-shaped-cookies-on-white-surface-9421572/ | Леся Терехова | Pexels License | temsilî: fotoğrafta yıldız kurabiye |
| `img/yemek/pirinc-patlagi.webp` | `pirinc-patlagi` | https://www.pexels.com/photo/close-up-photograph-of-rice-cakes-6103070/ | Eva Bronzini | Pexels License | Pirinç patlağı, tek ürün |
| `img/yemek/protein-bar.webp` | `protein-bar` | https://www.pexels.com/photo/close-up-photo-of-chocolate-with-nuts-13111782/ | Towfiqu barbhuiya | Pexels License | temsilî: fotoğrafta fındıklı çikolata |
| `img/yemek/meyve-suyu.webp` | `meyve-suyu` | https://www.pexels.com/photo/refreshing-glass-of-yellow-fruit-juice-isolated-35020135/ | César O'neill | Pexels License | Meyve suyu (nektar), tek ürün |
| `img/yemek/soda.webp` | `soda` | https://www.pexels.com/photo/glass-of-drink-with-ice-12987476/ | Srattha Nualsate | Pexels License | Soda / maden suyu (sade), tek ürün |
| `img/yemek/bira.webp` | `bira` | https://www.pexels.com/photo/a-mug-of-beer-in-close-up-shot-13031239/ | Adonyi Gábor | Pexels License | Bira, tek ürün |
| `img/yemek/sarap-kirmizi.webp` | `sarap-kirmizi` | https://www.pexels.com/photo/glass-of-wine-in-white-background-7597560/ | Alexandru Molnar | Pexels License | Şarap (kırmızı), tek ürün |
| `img/yemek/ton-baligi-suda.webp` | `ton-baligi-suda` | https://www.pexels.com/photo/canned-tuna-12001951/ | Towfiqu barbhuiya | Pexels License | Ton balığı konserve (suda, süzülmüş), tek ürün |
| `img/yemek/roka.webp` | `roka` | https://www.pexels.com/photo/arugula-leaves-4519017/ | Polina Tankilevitch | Pexels License | Roka, tek ürün |
| `img/yemek/brokoli.webp` | `brokoli` | https://www.pexels.com/photo/green-broccoli-on-white-surface-4564501/ | Sixpath Of Dewa | Pexels License | Brokoli (haşlanmış), tek ürün |
| `img/yemek/karnabahar.webp` | `karnabahar` | https://www.pexels.com/photo/fresh-organic-cauliflower-on-white-surface-39806542/ | Mustafa Akın | Pexels License | Karnabahar (haşlanmış), tek ürün |
| `img/yemek/bezelye.webp` | `bezelye` | https://www.pexels.com/photo/bunch-of-green-peas-768098/ | R Khalil | Pexels License | Bezelye (haşlanmış), tek ürün |
| `img/yemek/misir-haslanmis.webp` | `misir-haslanmis` | https://www.pexels.com/photo/fresh-yellow-corn-cobs-on-white-background-38519270/ | mackling | Pexels License | temsilî: koçanlar çiğ |
| `img/yemek/pancar.webp` | `pancar` | https://www.pexels.com/photo/close-up-shot-of-beetroots-on-white-surface-5758605/ | Eva Bronzini | Pexels License | temsilî: pancarlar çiğ |
| `img/yemek/avokado.webp` | `avokado` | https://www.pexels.com/photo/half-of-ripe-avocado-on-white-background-4352093/ | Jessica Lewis thepaintedsquare | Pexels License | Avokado, tek ürün |
| `img/yemek/pirasa-cig.webp` | `pirasa-cig` | https://www.pexels.com/photo/fresh-organic-leeks-on-white-surface-4965038/ | Larisa P. | Pexels License | Pırasa (çiğ), tek ürün |
| `img/yemek/taze-fasulye-cig.webp` | `taze-fasulye-cig` | https://www.pexels.com/photo/green-peas-on-white-surface-5202090/ | kaboompics | Pexels License | Pexels başlığı "peas"; fotoğrafta taze fasulye |
| `img/yemek/lahana-cig.webp` | `lahana-cig` | https://www.pexels.com/photo/a-cabbage-on-the-white-surface-13796758/ | Markus Winkler | Pexels License | Beyaz lahana (çiğ), tek ürün |
| `img/yemek/balkabagi-cig.webp` | `balkabagi-cig` | https://www.pexels.com/photo/assorted-pumpkins-on-the-table-5447067/ | Leeloo The First | Pexels License | temsilî: küçük kabaklar |
| `img/yemek/ay-cekirdegi.webp` | `ay-cekirdegi` | https://www.pexels.com/photo/a-sunflower-seeds-on-a-bowl-9186961/ | Nivedha Somasundaram | Pexels License | Ay çekirdeği (tuzlu, içi), tek ürün |
| `img/yemek/kraker.webp` | `kraker` | https://www.pexels.com/photo/stack-of-crispbread-against-wooden-background-36040721/ | Edita Brus | Pexels License | temsilî: gevrek ekmek |
| `img/yemek/patlamis-misir.webp` | `patlamis-misir` | https://www.pexels.com/photo/a-glass-bowl-filled-with-popcorn-13005062/ | Srattha Nualsate | Pexels License | Patlamış mısır (yağlı, tuzlu), tek ürün |
| `img/yemek/ayicek-yagi.webp` | `ayicek-yagi` | https://www.pexels.com/photo/clear-glass-with-yellow-liquid-1022403/ | Mareefe | Pexels License | temsilî: bardakta sarı yağ |
| `img/yemek/ketcap.webp` | `ketcap` | https://www.pexels.com/photo/ketchup-in-cute-ceramic-bowl-10519486/ | Teja J | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/yemek/yulaf-ezmesi.webp` | `yulaf-ezmesi` | https://www.pexels.com/photo/photo-of-oatmeal-in-a-pot-11112773/ | Karyna Panchenko | Pexels License | Yulaf ezmesi (kuru), tek ürün |
| `img/yemek/mercimek-haslanmis.webp` | `mercimek-haslanmis` | https://www.pexels.com/photo/hearty-lentil-dish-with-fresh-vegetables-35763746/ | Vural Yavas | Pexels License | temsilî: fotoğrafta sebzeli mercimek yemeği |
| `img/yemek/misir-gevregi.webp` | `misir-gevregi` | https://www.pexels.com/photo/cereal-served-on-breakfast-17997905/ | Salah Özil | Pexels License | Kâsede sütlü mısır gevreği, tam üstten |
| `img/yemek/dana-kiyma.webp` | `dana-kiyma` | https://www.pexels.com/photo/delicious-ground-beef-dish-with-garnish-30635695/ | IARA MELO | Pexels License | Kâsede pişmiş kıyma, tam üstten |
| `img/yemek/leblebi.webp` | `leblebi` | https://www.pexels.com/photo/roasted-chickpeas-with-red-beverage-in-sunlight-38731275/ | Mustafa Akın | Pexels License | Kâsede leblebi, tam üstten |
| `img/yemek/yer-fistigi.webp` | `yer-fistigi` | https://www.pexels.com/photo/top-view-of-roasted-red-peanuts-in-white-bowl-36720927/ | Elizabeth Ntalalai | Pexels License | Kâsede kavrulmuş yer fıstığı, tam üstten |
| `img/yemek/mozzarella.webp` | `mozzarella` | https://www.pexels.com/photo/tomatoes-and-cheese-on-a-plate-14840767/ | Manuel Mouzo | Pexels License | temsilî: fotoğrafta burrata |
| `img/yemek/whey-protein.webp` | `whey-protein` | https://www.pexels.com/photo/photo-of-a-white-powder-and-a-scoop-lying-on-the-blue-background-12625114/ | Towfiqu barbhuiya | Pexels License | Ölçü kaşığında protein tozu, tek ürün |
| `img/yemek/ayva.webp` | `ayva` | https://www.pexels.com/photo/yellow-fruit-quince-14045574/ | Sylwester Ficek | Pexels License | Yapraklı ayva, tek ürün |
| `img/yemek/asma-yapragi-salamura.webp` | `asma-yapragi-salamura` | https://www.pexels.com/photo/pile-of-sarma-near-vine-leaf-on-table-5626933/ | tugay aydın | Pexels License | Asma yaprağı, tek ürün |
| `img/yemek/sarap-beyaz.webp` | `sarap-beyaz` | https://www.pexels.com/photo/dynamic-wine-splash-in-clear-glass-30310253/ | Aurelijus U. | Pexels License | Kadehte beyaz şarap, tek ürün |
| `img/yemek/recel.webp` | `recel` | https://www.pexels.com/photo/top-view-of-jar-with-jam-on-table-4963718/ | kaboompics | Pexels License | Kavanozda reçel, tam üstten |
| `img/yemek/kuru-kayisi.webp` | `kuru-kayisi` | https://www.pexels.com/photo/vintage-plate-with-dried-apricots-on-white-34840275/ | Golboo Maghooli | Pexels License | Desenli tabakta gün kurusu kayısı, tam üstten |
| `img/yemek/bulgur-cig.webp` | `bulgur-cig` | https://www.pexels.com/photo/brown-wooden-spoon-with-bulgur-10487660/ | Victoria Bowers | Pexels License | Tahta kaşıkta bulgur, tek ürün |
| `img/yemek/raki.webp` | `raki` | https://www.pexels.com/photo/glass-of-hot-drink-with-anise-5946641/ | Charlotte May | Pexels License | temsilî: fotoğrafta anasonlu sıcak içecek |
| `img/yemek/seftali.webp` | `seftali` | https://www.pexels.com/photo/freshly-picked-peaches-in-metal-bowl-outdoors-38695710/ | Sibel Ö. | Pexels License | Kâsede şeftali, tam üstten |
| `img/yemek/biber-salcasi.webp` | `biber-salcasi` | https://www.pexels.com/photo/indonesian-sambal-with-lime-on-wooden-table-37079579/ | Wahyu Prabowo | Pexels License | temsilî: fotoğrafta acı biber ezmesi (sambal) |
| `img/yemek/yesil-mercimek-cig.webp` | `yesil-mercimek-cig` | https://www.pexels.com/photo/grains-on-the-table-7421306/ | Vie Studio | Pexels License | temsilî: fotoğrafta maş fasulyesi |
| `img/yemek/enerji-icecegi.webp` | `enerji-icecegi` | https://www.pexels.com/photo/white-soda-can-on-white-surfance-9462402/ | Леся Терехова | Pexels License | temsilî: fotoğrafta etiketsiz kutu içecek |
| `img/yemek/gofret.webp` | `gofret` | https://commons.wikimedia.org/wiki/File:2023_Wafle_waniliowe_Wawel_bez_dodatku_cukru_(2).jpg | Jacek Halicki | CC BY-SA 4.0 | Gofret, tek ürün |
| `img/yemek/hardal.webp` | `hardal` | https://commons.wikimedia.org/wiki/File:Bitterballen_with_Dijon_mustard_-_Taproom_%E2%80%98t_Blauwe_Theehuis_2024-11-26.jpg | Andy Li | CC0 | Fotoğraftaki sos kabı kırpıldı, eğik çekim dikeyde esnetildi |
| `img/yemek/cookie-fistik-ezmeli.webp` | `cookie-fistik-ezmeli` | https://commons.wikimedia.org/wiki/File:Peanut_butter_cookies_(5044666692).jpg | Aimee Plesa from Springboro OH, USA | CC BY 2.0 | 1.20.1 ad ve görsel uyumu; 1600 px; zemin beyaz tabak (kadrajı dolduruyor). Üç kurabiye üst üste. |
| `img/yemek/muffin-sade.webp` | `muffin-sade` | https://commons.wikimedia.org/wiki/File:Plain_vanilla_muffin_in_Tuntorp.jpg | W.carter | CC BY-SA 4.0 | 1.20.1 ad ve görsel uyumu; Zemin buruşuk açık renk pişirme kâğıdı; muffin koyu, ayrım iyi ama zemin dokulu. |
| `img/yemek/muffin-frambuazli.webp` | `muffin-frambuazli` | https://commons.wikimedia.org/wiki/File:2020-02-25_14_30_04_A_Great_Harvest_Bread_Company_Raspberry_Choc-Chip_Muffin_in_the_Dulles_section_of_Sterling,_Loudoun_County,_Virginia.jpg | Famartin | CC BY-SA 4.0 | 1.20.1 ad ve görsel uyumu; Düz açık gri zemin; frambuaz görünür, az miktarda çikolata parçası da var. Görselde logo yok. |
| `img/yemek/elmali-tarcinli-kek.webp` | `elmali-tarcinli-kek` | https://www.pexels.com/photo/piece-of-pie-with-apples-and-cinnamon-on-a-plate-17880798/ | Samar Hameed | Pexels License | 1.20.1 ad ve görsel uyumu; Tabak tam üstten ve tam görünür; daire tabağın kenarına oturuyor (görselin üstündeki tepsi ve elma daire dışında kalıyor). |
| `img/yemek/affogato-tatli.webp` | `affogato-tatli` | https://www.pexels.com/photo/an-affogato-drink-on-ceramic-cup-with-saucer-14704659/ | mohammad khorram | Pexels License | 1.20.1 ad ve görsel uyumu; Siyah sade zemin, tek fincan. |
| `img/yemek/kuru-armut.webp` | `kuru-armut` | https://commons.wikimedia.org/wiki/File:Ged%C3%B6rrte_Birne_(Seckel_pear).jpg | Joris Egger | CC BY-SA 3.0 | 1.20.1 ad ve görsel uyumu; Kâse tam görünür, beyaz örtü üstünde; daire kâse ağzına göre. |
| `img/yemek/banana-bread.webp` | `banana-bread` | https://www.pexels.com/photo/sliced-brown-bread-on-white-surface-5419311/ | Polina Tankilevitch | Pexels License | 1.20.1 ad ve görsel uyumu; Somun ve iki dilim birlikte (tek ürün); üstte ceviz var. Kaynak 2000x3000. |
| `img/yemek/san-sebastian-cikolatali.webp` | `san-sebastian-cikolatali` | https://www.pexels.com/photo/slice-of-san-sebastian-cheesecake-with-chocolate-25746354/ | Melike B | Pexels License | 1.20.1 ad ve görsel uyumu; Kaynak, üstteki fincanı çıkarmak için kırpıldı (y1050-3300 / 2400x3600 aslı); tabak kenarları kadraj dışında, zemin beyaz. |
| `img/yemek/brownie-cevizli.webp` | `brownie-cevizli` | https://www.pexels.com/photo/delicious-walnut-brownie-on-white-plate-33813613/ | Ashwin Kumar | Pexels License | 1.20.1 ad ve görsel uyumu; Brownie dikdörtgen beyaz tabakta; çevresinde birkaç ceviz ve kırıntı var. |
| `img/yemek/simit-sarayi-sade-cookie.webp` | `simit-sarayi-sade-cookie` | https://www.pexels.com/photo/crisp-sugar-cookie-on-simple-background-31116122/ | Kate L. | Pexels License | 1.20.1 ad ve görsel uyumu; Damla çikolatasız, sade cookie; üstten. |
| `img/yemek/simit-sarayi-cikolatali-ekler.webp` | `simit-sarayi-cikolatali-ekler` | https://www.pexels.com/photo/chocolate-eclair-on-minimalist-background-36673065/ | Max Griss | Pexels License | 1.20.1 ad ve görsel uyumu; Ekler siyah-yeşil ince bir karton altlık üstünde; rembg altlığı da alabilir. |
| `img/yemek/cikolatali-bar.webp` | `cikolatali-bar` | https://www.pexels.com/photo/stacked-sliced-chocolate-bars-4187498/ | Polina Tankilevitch | Pexels License | 1.20.1 ad ve görsel uyumu; Ambalaj ve marka yok; kesitte karamel, fıstık ve nuga görünüyor. Dört parça üst üste. |
| `img/yemek/tarif-peynirli-ekmek.webp` | `tarif-peynirli-ekmek` | https://www.pexels.com/photo/toast-with-cheese-and-vegetables-5150320/ | Roman Odintsov | Pexels License | 1.20.1 ad ve görsel uyumu; Üstte fesleğen yaprağı ve altta az miktarda yeşil sebze ezmesi var; tabak kadrajda kesik, rembg ekmeği tabaktan ayırmalı. |
| `img/yemek/arabica-visneli-brownie.webp` | `arabica-visneli-brownie` | https://www.pexels.com/photo/delicious-chocolate-cherry-brownie-close-up-39527510/ | Arda Kaykısız | Pexels License | 1.20.1 ad ve görsel uyumu; Üstteki ikinci tabağı çıkarmak için kırpıldı (y850-3200 / 2400x3200 aslı). Tabak desenli; brownie koyu, ayrışma kolay olmalı. Üstte iri beyaz çikolata diskleri de var. |
| `img/yemek/dondurma-kulah-top.webp` | `dondurma-kulah-top` | https://www.pexels.com/photo/ice-cream-with-chocolate-syrup-and-sprinkles-5796721/ | Claudio Ruiz | Pexels License | 1.20.1 ad ve görsel uyumu; açık mavi-beyaz sade zemin; üst top mavi renkli |
| `img/yemek/tarif-suzme-kase.webp` | `tarif-suzme-kase` | https://www.pexels.com/photo/slices-of-strawberries-in-white-bowl-7508116/ | elif tekkaya | Pexels License | 1.20.1 ad ve görsel uyumu; çilekler baskın, yoğurt aralardan görünüyor |
| `img/yemek/muz-cipsi.webp` | `muz-cipsi` | https://commons.wikimedia.org/wiki/File:Banana_Chips_from_India.jpg | Barthateslisa | CC BY-SA 4.0 | 1.20.1 ad ve görsel uyumu; Kaynak 1920x2560 (Commons küçük boyutu). Tabak hafif oval; daire dış kenara oturuyor. |
| `img/yemek/jole-seker.webp` | `jole-seker` | https://commons.wikimedia.org/wiki/File:Gummy_bears_(6101051794).jpg | David O'Hare | CC BY 2.0 | 1.20.1 ad ve görsel uyumu; Kaynak 3840 px küçültülmüş sürüm. Yığının alt ucundaki yeşil ayıcık kadrajın alt kenarına değiyor. |
| `img/yemek/sakiz-sekerli.webp` | `sakiz-sekerli` | https://commons.wikimedia.org/wiki/File:Kaugummis.jpg | Pascua Theus | CC BY-SA 2.5 | 1.20.1 ad ve görsel uyumu; Kaynak 1280 px (asıl 1300 px). Siyah kumaş zemin, ürünle güçlü zıtlık. |
| `img/yemek/draje.webp` | `draje` | https://commons.wikimedia.org/wiki/File:Smarties_Schokolinsen_(24722845410).jpg | Anka Albrecht | CC BY 2.0 | 1.20.1 ad ve görsel uyumu; Kaynak 1920 px. Drajelerde baskı ya da logo yok. |
| `img/yemek/findikli-cikolata.webp` | `findikli-cikolata` | https://www.pexels.com/photo/pile-of-chocolate-bar-1693027/ | Susanne Jutzeler | Pexels License | 1.20.1 ad ve görsel uyumu; Zemin açık gri; altta koyu desenli altlık ve kenarlarda el yazısı desenli kumaş var (marka değil), rembg ile çikolata yığını ayrılmalı. |
| `img/yemek/uc-sutlu-pasta.webp` | `uc-sutlu-pasta` | https://www.pexels.com/photo/delicious-tres-leches-cake-with-cherries-in-quito-ecuador-37228442/ | Cristian Arteaga | Pexels License | 1.20.1 ad ve görsel uyumu; Dikdörtgen tabak açık gri ahşap zeminde; tabakla birlikte kesilmeli. |
| `img/yemek/kartopu-pasta.webp` | `kartopu-pasta` | https://www.pexels.com/photo/piece-of-cake-sprinkles-with-coconut-shrims-5149337/ | Roman Odintsov | Pexels License | 1.20.1 ad ve görsel uyumu; Koyu yeşil tabak zemin; beyaz dilim zıt, yalnız dilim kesilmeli. |

## G4 parti 8, indirme tarihi 6 Aralık 2026 (Wikimedia Commons)

Kullanıcı kararı (6 Aralık gece): birebir fotoğraf Pexels'te yoksa Wikimedia Commons'tan CC BY / CC BY-SA ya da kamu malı fotoğraf alınır. Atıf koşulu: fotoğrafçı ve lisans kapakta (silik yazı) ve Hakkında > Fotoğraf kaynakları sayfasında yazılır. Uyarlama: yalnız kırpma, ölçek, beyaz dengesi ve parlaklık; tabak ortak zemine alındı. CC BY-SA uyarlamalar aynı lisansla paylaşılır.

| Dosya | Yemek (`foods.js` id) | Kaynak sayfa | Fotoğrafçı | Lisans | Not |
|---|---|---|---|---|---|
| `img/yemek/nohut-salatasi.webp` | `nohut-salatasi` | https://commons.wikimedia.org/wiki/File:Chickpea_Chop_Salad_(9484308160).jpg | Cajsa Lilliehook from Portland | CC BY-SA 2.0 | Beyaz kâsede nohut salatası, tam üstten |

## G4 parti 16 (Commons, Türk mutfağı ve ürünler), indirme tarihi 7 Aralık 2026 (Wikimedia Commons)

Kullanıcı kararı (6 Aralık gece): birebir fotoğraf Pexels'te yoksa Wikimedia Commons'tan CC BY / CC BY-SA ya da kamu malı fotoğraf alınır. Atıf koşulu: fotoğrafçı ve lisans kapakta (silik yazı) ve Hakkında > Fotoğraf kaynakları sayfasında yazılır. Uyarlama: yalnız kırpma, ölçek, beyaz dengesi ve parlaklık; tabak ortak zemine alındı. CC BY-SA uyarlamalar aynı lisansla paylaşılır.

Bu partide hafif eğik, kadraja taşan tabaklar dikeyde esnetilerek yuvarlaklaştırıldı (oran 0,68–0,79; her birinin oranı `tools/gorsel-ayar.json` `duzeltme` alanında). İçerik aynı, yalnız geometri.

| Dosya | Yemek (`foods.js` id) | Kaynak sayfa | Fotoğrafçı | Lisans | Not |
|---|---|---|---|---|---|
| `img/yemek/kuskus.webp` | `kuskus` | https://commons.wikimedia.org/wiki/File:Liat_Portal_for_Foodie_Disorder_-_Algerian_dairy_couscous_with_turnips_and_fava_beans.jpg | HaJunkiyada | CC BY-SA 4.0 | Tabakta kuskus, tam üstten |
| `img/yemek/kuru-uzum.webp` | `kuru-uzum` | https://commons.wikimedia.org/wiki/File:2023_Rodzynki_(1).jpg | Jacek Halicki | CC BY-SA 4.0 | Tabakta kuru üzüm, tam üstten |
| `img/yemek/mayonez.webp` | `mayonez` | https://commons.wikimedia.org/wiki/File:Homemade_mayonnaise_(4059871654).jpg | Stacy Spensley | CC BY 2.0 | Cam kâsede mayonez, tam üstten |
| `img/yemek/soya-sosu.webp` | `soya-sosu` | https://commons.wikimedia.org/wiki/File:Soy_sauce_2.jpg | 국립국어원 | CC BY-SA 2.0 kr | Cam kâsede soya sosu, tam üstten |
| `img/yemek/domates-salcasi.webp` | `domates-salcasi` | https://commons.wikimedia.org/wiki/File:Tomato_Industrial_Museum_D._Nomikos_-_Santorini_tomato_paste.jpg | Lajmmoore | CC BY-SA 4.0 | Kâsede domates salçası, tam üstten |
| `img/yemek/kuru-fasulye-cig.webp` | `kuru-fasulye-cig` | https://commons.wikimedia.org/wiki/File:Dried_sorana_beans.jpg | Valereee | CC BY-SA 4.0 | Tabakta kuru fasulye, tam üstten |


`dil-peyniri` ve `tahin-helvasi` 7 Aralık'ta aynı fotoğraflarla ürün setine taşındı (daire kesim yerine dekupe); kayıtları "Ürün seti" tablosunda.

## Malzeme seti (G5), indirme tarihi 6 Aralık 2026

`img/malzeme/<id>.webp`, 128 px, `tools/malzeme-hazirla.py` (tek ürün rembg ile dekupe, kâse daireyle). Hepsi Pexels License. Elenen: tereyağı adayı 17198758 (başlığı "Cheese with Parsley": peynir).

| Dosya | Malzeme (`foods.js` id) | Kaynak sayfa | Fotoğrafçı | Lisans |
|---|---|---|---|---|
| `img/malzeme/sogan.webp` | `sogan` | https://www.pexels.com/photo/food-vegetables-cooking-onions-12296935/ | Paul Seling | Pexels License |
| `img/malzeme/domates.webp` | `domates` | https://www.pexels.com/photo/closeup-of-one-tomato-on-the-vine-15143967/ | Frank Schrader | Pexels License |
| `img/malzeme/zeytinyagi.webp` | `zeytinyagi` | https://www.pexels.com/photo/photo-of-olives-on-a-bowl-4109912/ | Polina Tankilevitch | Pexels License |
| `img/malzeme/tuz.webp` | `tuz` | https://www.pexels.com/photo/wooden-brush-with-bowl-of-salt-on-shabby-surface-6621190/ | Monstera Production | Pexels License |
| `img/malzeme/haslanmis-yumurta.webp` | `haslanmis-yumurta` | https://www.pexels.com/photo/eggs-over-white-surface-7333136/ | Evgeniy Alekseyev | Pexels License |
| `img/malzeme/limon-suyu.webp` | `limon-suyu` | https://www.pexels.com/photo/fresh-lemons-on-white-background-34543890/ | Yiğit Can Özay | Pexels License |
| `img/malzeme/bugday-unu.webp` | `bugday-unu` | https://www.pexels.com/photo/a-bowl-of-flour-on-the-table-7110178/ | Tara Winstead | Pexels License |
| `img/malzeme/yesil-biber.webp` | `yesil-biber` | https://www.pexels.com/photo/green-chili-pepper-20088835/ | Munawar Hussain | Pexels License |
| `img/malzeme/sarimsak.webp` | `sarimsak` | https://www.pexels.com/photo/close-up-shot-of-a-garlic-5973583/ | Татьяна Довгополик | Pexels License |
| `img/malzeme/maydanoz.webp` | `maydanoz` | https://www.pexels.com/photo/close-up-photo-of-parsley-4113888/ | alleksana | Pexels License |
| `img/malzeme/patates-cig.webp` | `patates-cig` | https://www.pexels.com/photo/close-up-of-potatoes-on-a-black-surface-11037935/ | Bruno Scramgnon | Pexels License |
| `img/malzeme/patlican-cig.webp` | `patlican-cig` | https://www.pexels.com/photo/white-and-purple-eggplant-1340856/ | Burak The Weekender | Pexels License |
| `img/malzeme/salatalik.webp` | `salatalik` | https://www.pexels.com/photo/green-cucumber-on-white-surface-4203056/ | kaboompics | Pexels License |
| `img/malzeme/kabak.webp` | `kabak` | https://www.pexels.com/photo/three-white-squash-are-sitting-on-a-white-surface-26926784/ | Rahime Gül | Pexels License |
| `img/malzeme/kirmizi-biber.webp` | `kirmizi-biber` | https://www.pexels.com/photo/wet-red-bell-pepper-9573478/ | Екатерина | Pexels License |
| `img/malzeme/tereyagi.webp` | `tereyagi` | https://www.pexels.com/photo/sliced-butter-in-white-ceramic-bowl-10165696/ | Vladimír Sládek | Pexels License |
| `img/malzeme/seker.webp` | `seker` | https://www.pexels.com/photo/close-up-of-sugar-crystals-in-a-white-bowl-37105582/ | Irma Sjachlan | Pexels License |
| `img/malzeme/dana-kiyma-cig.webp` | `dana-kiyma-cig` | https://www.pexels.com/photo/strands-of-ground-meat-7284305/ | Alexas Fotos | Pexels License |
| `img/malzeme/sut-tam-yagli.webp` | `sut-tam-yagli` | https://www.pexels.com/photo/a-glass-of-milk-on-a-white-surface-4324359/ | Engin Akyurt | Pexels License |
| `img/malzeme/pirinc-cig.webp` | `pirinc-cig` | https://www.pexels.com/photo/bowl-of-raw-rice-on-a-white-background-31555433/ | Waskyria Miranda | Pexels License |
| `img/malzeme/yogurt-tam-yagli.webp` | `yogurt-tam-yagli` | https://www.pexels.com/photo/yogurt-on-a-clay-bowl-with-mint-leaves-5191723/ | mustafa türkeri | Pexels License |
| `img/malzeme/havuc.webp` | `havuc` | https://www.pexels.com/photo/bunch-of-carrots-on-white-table-6740693/ | Dziana Hasanbekava | Pexels License |
| `img/malzeme/tavuk-gogsu-cig.webp` | `tavuk-gogsu-cig` | https://www.pexels.com/photo/raw-chicken-on-white-ceramic-plate-5769381/ | Leeloo The First | Pexels License |
| `img/malzeme/marul.webp` | `marul` | https://www.pexels.com/photo/fresh-green-lettuce-in-a-white-square-bowl-11287049/ | This Life's Illusions | Pexels License |
| `img/malzeme/dereotu.webp` | `dereotu` | https://www.pexels.com/photo/green-vegetable-on-white-surface-8599714/ | Polina Tankilevitch | Pexels License |
| `img/malzeme/ceviz.webp` | `ceviz` | https://www.pexels.com/photo/brown-nuts-on-the-bowl-6958720/ | kaboompics | Pexels License |
| `img/malzeme/nohut-cig.webp` | `nohut-cig` | https://www.pexels.com/photo/chickpeas-in-a-bowl-7090130/ | Paula Berken | Pexels License |
| `img/malzeme/mantar.webp` | `mantar` | https://www.pexels.com/photo/mushrooms-in-clear-glass-bowl-5950414/ | alleksana | Pexels License |
| `img/malzeme/ispanak-cig.webp` | `ispanak-cig` | https://www.pexels.com/photo/spinach-leaves-on-a-gray-surface-4506881/ | Bogdan Krupin | Pexels License |
| `img/malzeme/kirmizi-mercimek-cig.webp` | `kirmizi-mercimek-cig` | https://www.pexels.com/photo/red-lentils-in-white-ceramic-bowl-8108209/ | MART PRODUCTION | Pexels License |
| `img/malzeme/beyaz-ekmek.webp` | `beyaz-ekmek` | https://www.pexels.com/photo/stack-of-bread-slices-19953729/ | Tika Sofyan | Pexels License |
| `img/malzeme/makarna-cig.webp` | `makarna-cig` | https://www.pexels.com/photo/uncooked-spaghetti-noodles-on-white-surface-4518806/ | Polina Tankilevitch | Pexels License |
| `img/malzeme/ketcap.webp` | `ketcap` | https://www.pexels.com/photo/ketchup-in-cute-ceramic-bowl-10519486/ | Teja J | Pexels License |
| `img/malzeme/ayicek-yagi.webp` | `ayicek-yagi` | https://www.pexels.com/photo/clear-glass-with-yellow-liquid-1022403/ | Mareefe | Pexels License |

## Zeminler

`img/yemek/zemin-koyu.webp` (gece: sıcak koyu taş) ve `img/yemek/zemin-acik.webp` (gün: keten) fotoğraf değil; `tools/gorsel-hazirla.py` sabit tohumlu gürültüden üretir. Lisans gerekmez. Koordinatör onayı bekliyor.

## Boş tabak tabanı düzeltmesi (7 Aralık 2026)

Kullanıcı uyarısı: büyük tabakta küçük kalan yemekler "boş taban" gibi görünüyordu. Aşağıdaki 14 görselde yemek tabaktan ayrıldı ve kadrajı dolduracak biçimde büyütüldü (uzun kenar %80, en çok 1,6 kat): `tools/tabak-doldur.py`. Kaynak fotoğraflar, fotoğrafçılar ve lisanslar yukarıdaki satırlarla aynı; uyarlama yalnız kırpma ve ölçek (CC BY-SA olanlar aynı lisansla). Önce/sonra: `docs/tasarim/onay/gorsel/foto-bos-tabak-koyu.jpg`, `foto-bos-tabak-acik.jpg`.

`somon-izgara`, `krem-peynir`, `tulumba`, `trilece`, `kadayif`, `tost-karisik`, `cheesecake`, `lavas`, `sosisli-sandvic`, `yulaf-lapasi`, `pisi`, `sekerpare`, `patlican-kizartmasi`, `patlican-kozlenmis`.

`kazandibi` ve `profiterol` eski fotoğraftan temiz kesilemedi (kaşık, dağınık sos); kullanıcı isteğiyle yeni fotoğraf alındı (Commons "Kazandibi 2023", Basak, CC BY-SA 4.0; Pexels 20545324, Nadin Sh). İkisi de hafif eğik çekim, tabak kadraja tam girmediği için yalnız tatlı kesildi. Profiterolde tabak kenarı renkle ayıklandı (`TABAK_AYIKLA`).

Bakılıp değiştirilmeyenler: `dondurma` ve `muhallebi` (kâse zaten dolu).

## Paketli ürünler (Open Food Facts), indirme tarihi 17 Aralık 2026

> **22 Aralık 2026:** `img/urun/` altındaki bütün ambalaj fotoğrafları (Open Food Facts, market ve marka siteleri) uygulamadan çıkarıldı.
> Paketli ürünler artık ambalajsız ortak tür görseli gösterir (`img/urun/tur/`); kaynak ve lisans kaydı `tools/veri/urun-tur.json`, özet
> `docs/LISANSLAR.md`. Aşağıda yalnız **veri** maddeleri geçerlidir; fotoğraf maddeleri geçmiş kaydı olarak durur.

Markalı paketli ürünlerin (cips, çikolata, gofret, bisküvi, kek, dondurma, gazlı içecek, gevrek, bar…) besin değerleri ve ambalaj fotoğrafları **Open Food Facts**'ten (https://world.openfoodfacts.org) alındı.

- **Veri:** Open Database License (ODbL 1.0), https://opendatacommons.org/licenses/odbl/1-0/. Tek tek değerler Database Contents License (DbCL 1.0). Uygulamadaki `js/paketli.js` bu veritabanından türetilmiş bir alt kümedir ve aynı lisansla paylaşılır; kaynak atfı dosya başında ve uygulamada (Ayarlar > Hakkında > Fotoğraf kaynakları, porsiyon sayfasındaki fotoğraf altı).
- **Fotoğraflar:** Creative Commons Attribution-ShareAlike 3.0 (CC BY-SA 3.0), https://creativecommons.org/licenses/by-sa/3.0/deed.tr. Atıf: "Open Food Facts katkıcıları". Değişiklik: ön yüz fotoğrafı 160×160 px'e küçültüldü, beyaz zemine ortalandı (kırpma yok); türetilmiş görseller (`img/urun/<barkod>.webp`) aynı lisansla paylaşılır.
- **Seçim:** OFF'ta Türkiye etiketli ürünler, kategori başına en çok taranan 200 ürün; adı, markası ve 100 g besin değerleri (enerji, protein, karbonhidrat, yağ) tam olan, 4p + 4c + 9f ile enerjisi ±%20 tutarlı, Latin harfli Türkçe adlı kayıtlar. Her kaydın `barkod` alanı OFF ürün sayfasını bulur: `https://world.openfoodfacts.org/product/<barkod>`.
- **Neden marka siteleri değil:** depo herkese açık ve GitHub Pages'te yayınlanıyor; marka sitelerindeki ürün fotoğrafları telifli ve yeniden yayın izni yok. Open Food Facts'te aynı ürünlerin fotoğrafları kullanıcılar tarafından çekilip açık lisansla paylaşılmış.
- **Üretim:** `tools/paketli-hazirla.mjs` (OFF arama API'si → `js/paketli.js`). Ürün görselleri ayrı işte üretilir (`tools/urun-indir.py` → `img/urun/<barkod>.webp` ve `tools/veri/urun-manifest.json`); `tools/paketli-uret.mjs` manifesti `js/paketli.js`'e bağlar (manifestteki her ürün girer; etikette lif yoksa kategori tahmini "yaklaşık" diye gösterilir) (aynı barkod güncellenir, yenisi eklenir, `foto` bayrağı yalnız görsel dosyası varsa). Görsel dosyası yoksa ya da inmezse uygulama kategori simgesini gösterir.
- **Atıf:** `img/urun/` için: Open Food Facts katkıcıları, CC BY-SA 3.0; veriler Open Food Facts katkıcıları, ODbL 1.0. Her ürünün kaynak sayfası ve görseli yükleyen kullanıcı manifestte.
- **Fotoğrafların yolu:** OFF'un görsel sunucusu (images.openfoodfacts.org) bu ağdan açılmadı; aynı ham yüklemeler OFF'un AWS açık veri kovasından (`openfoodfacts-images.s3.eu-west-3.amazonaws.com`) alındı. Fotoğrafların bir kısmı kardeş iş "ürün görselleri" aracıyla (`tools/urun-indir.py`, OFF'un seçili ön yüz kırpmasıyla, en uzun kenar 160 px) üretildi; kalanı `tools/urun-foto-hazirla.py` ile (ön yüz fotoğrafı beyaz zemine ortalandı, 160×160 px). İkisinde de içerik değiştirilmedi, yalnız kırpma, küçültme ve WebP sıkıştırma var.
- **Önbellek:** `sw.js` ürün fotoğraflarını önceden indirmez; ilk görüldüğünde yemek fotoğraflarıyla aynı kalıcı önbelleğe (`kiloa-yemek-1`) alır, sonra internetsiz açılır. Listede `loading="lazy"`.
- Etiket değerleri üretici tarafından değiştirilebilir; uygulamadaki değer indirme tarihindeki OFF kaydıdır.

## Temsilî paylaşım, ikinci dalga (17 Aralık 2026)

Salatalar, yemekler, tatlılar ve kafe zinciri ürünleri. Kural aynı: birebir fotoğrafı olmayan kayıt, görünüşü yakın genel bir yemeğin
fotoğrafını "temsilî" etiketle paylaşır; künye o fotoğrafın satırındadır (yeni indirme yok). Kafe zincirlerinin (Starbucks, Kahve Dünyası,
Simit Sarayı, Gloria Jean's, Caribou, Espressolab, Mado) fotoğrafları kullanılmaz; zincir ürünü genel benzer yemeğin fotoğrafını gösterir,
benzeri yoksa kategori simgesi kalır. Benzeri olmayan yeni kayıtlarda da (magnolia çeşitleri, bowl'lar, dünya mutfağı) kategori simgesi var.

| Paylaşılan fotoğraf | Kayıtlar |
|---|---|
| `acma` | `simit-sarayi-acma` |
| `akdeniz-salatasi` | `akdeniz-salatasi-sossuz`, `yunan-salatasi`, `yunan-salatasi-sossuz` |
| `avokadolu-salata` | `avokadolu-salata-sossuz` |
| `baklava` | `fistikli-baklava`, `kuru-baklava`, `havuc-dilimi-baklava`, `mado-fistikli-baklava` |
| `bulgur-pilavi` | `domatesli-bulgur`, `meyhane-pilavi` |
| `cheesecake` | `cheesecake-limonlu`, `cheesecake-frambuazli`, `cheesecake-lotus`, `cheesecake-cikolatali`, `cheesecake-yaban-mersinli`, `starbucks-cheesecake`, `kahve-dunyasi-lotus-cheesecake`, `kahve-dunyasi-san-sebastian`, `simit-sarayi-cheesecake`, `gloria-jeans-cheesecake`, `gloria-jeans-cheesecake-limonlu`, `caribou-cheesecake-frambuazli`, `espressolab-san-sebastian` |
| `coban-salata` | `coban-salata-sossuz` |
| `dondurma` | `sundae`, `mado-kaymakli-dondurma` |
| `et-sote` | `sac-kavurma` |
| `gavurdagi-salatasi` | `gavurdagi-salatasi-sossuz` |
| `gozleme-peynirli` | `gozleme-kiymali` |
| `hamsi-tava` | `istavrit-tava` |
| `irmik-helvasi` | `dondurmali-irmik-helvasi`, `mado-dondurmali-irmik-helvasi` |
| `ispanakli-borek` | `kol-boregi-ispanakli` |
| `kadayif` | `kadayif-dolmasi`, `dondurmali-kadayif` |
| `kek` | `starbucks-havuclu-kek`, `starbucks-limonlu-kek`, `starbucks-banana-bread`, `gloria-jeans-havuclu-kek`, `caribou-havuclu-kek`, `caribou-banana-bread` |
| `kinoa-salatasi` | `kinoa-salatasi-sossuz` |
| `kisir` | `tabule` |
| `kunefe` | `mado-kunefe` |
| `kurabiye` | `starbucks-cookie`, `kahve-dunyasi-cookie`, `gloria-jeans-cookie`, `caribou-cookie`, `espressolab-cookie` |
| `kuzu-sis` | `cag-kebabi`, `cop-sis` |
| `levrek-izgara` | `lufer-izgara` |
| `makarna-salatasi` | `makarna-salatasi-yogurtlu` |
| `mevsim-salata` | `marul-salatasi` |
| `musakka` | `kabak-musakka` |
| `nohut-salatasi` | `nohut-salatasi-sossuz` |
| `patates-salatasi` | `patates-salatasi-mayonezli` |
| `piyaz` | `piyaz-tahinli` |
| `pizza-karisik` | `pizza-pepperoni` |
| `pogaca-sade` | `simit-sarayi-pogaca-kasarli`, `simit-sarayi-pogaca-patatesli` |
| `profiterol` | `simit-sarayi-profiterol`, `mado-profiterol` |
| `roka-salatasi` | `roka-parmesan-salatasi`, `roka-parmesan-sossuz` |
| `sezar-salata` | `sezar-salata-tavuksuz`, `sezar-salata-sossuz` |
| `simit` | `simit-sarayi-simit` |
| `su-boregi` | `simit-sarayi-su-boregi` |
| `sutlac` | `simit-sarayi-sutlac`, `mado-sutlac` |
| `tavuk-but-izgara` | `firin-tavuk-baget` |
| `tavuklu-salata` | `tavuklu-salata-sossuz` |
| `ton-balikli-salata` | `ton-balikli-salata-sossuz` |
| `tost-karisik` | `kahve-dunyasi-tost-kasarli` |
| `trilece` | `karamelli-trilece`, `cikolatali-trilece` |
| `waffle` | `dondurmali-waffle` |
| `yesil-mercimek-salatasi` | `mercimek-salatasi-sossuz` |

Besin değerleri: USDA FoodData Central (SR Legacy / FNDDS) benzer kayıtları ve TürKomp; yoksa tarifin malzemelerinden hesap. Kafe zinciri
ürünlerinde zincirlerin yayımladığı tablolar bu turda taranmadı; değerler benzer tarif ortalaması ve tipik dilim gramajı, arayüzde "yaklaşık" yazar.

## Meyve ve tatlı seti (120/tatli-meyve), indirme tarihi 17 Aralık 2026 (Wikimedia Commons)

Tek ürün setiyle aynı işlem (`tools/urun-hazirla.py`, mod `nesne`): arka plan silindi, ortaya alındı, ortak gölge. Uyarlama yalnız dekupe, ölçek ve gölge; CC BY-SA olanlar aynı lisansla.

| Dosya | Kayıt (`foods.js` id) | Kaynak sayfa | Fotoğrafçı | Lisans | Not |
|---|---|---|---|---|---|
| `img/yemek/limon.webp` | `limon` | https://commons.wikimedia.org/wiki/File:Lemon.jpg | André Karwath aka Aka | CC BY-SA 2.5 | Bütün ve yarım limonlar, tek ürün |
| `img/yemek/misket-limonu.webp` | `misket-limonu` | https://commons.wikimedia.org/wiki/File:Lime-Whole-Split.jpg | Evan-Amos | CC0 | Bütün ve yarım misket limonu, tek ürün |
| `img/yemek/ananas.webp` | `ananas` | https://commons.wikimedia.org/wiki/File:Ananas~May_2008-1.jpg | Alvesgaspar | CC BY-SA 3.0 | Ananas, tek ürün |
| `img/yemek/mango.webp` | `mango` | https://commons.wikimedia.org/wiki/File:Mango_on_white.jpg | Rhododendrites | CC BY-SA 4.0 | Mango, tek ürün |
| `img/yemek/nektarin.webp` | `nektarin` | https://commons.wikimedia.org/wiki/File:Nectarine_on_white.jpg | Rhododendrites | CC BY-SA 4.0 | Nektarin, tek ürün |
| `img/yemek/bogurtlen.webp` | `bogurtlen` | https://commons.wikimedia.org/wiki/File:Blackberry_(Rubus_fruticosus).jpg | Ivar Leidus | CC BY-SA 4.0 | Böğürtlen, tek ürün |
| `img/yemek/ahududu.webp` | `ahududu` | https://commons.wikimedia.org/wiki/File:Raspberries_(40971).jpg | Rhododendrites | CC BY-SA 4.0 | Ahududu, tek ürün |
| `img/yemek/yaban-mersini.webp` | `yaban-mersini` | https://commons.wikimedia.org/wiki/File:Dish_of_blueberries.jpg | Petar Milošević | CC BY-SA 4.0 | Kâsede yaban mersini, tek ürün |
| `img/yemek/trabzon-hurmasi.webp` | `trabzon-hurmasi` | https://commons.wikimedia.org/wiki/File:Persimmon_(fuyu).jpg | Rhododendrites | CC BY-SA 4.0 | Trabzon hurması, tek ürün |
| `img/yemek/ejder-meyvesi.webp` | `ejder-meyvesi` | https://commons.wikimedia.org/wiki/File:Pitaya_ed2.jpg | SMasters | CC BY-SA 3.0 | Bütün ve kesilmiş ejder meyvesi, tek ürün |
| `img/yemek/lici.webp` | `lici` | https://commons.wikimedia.org/wiki/File:Litchi_chinensis_on_white_background.jpg | Filo gèn' | CC BY-SA 4.0 | Liçi, tek ürün |
| `img/yemek/guava.webp` | `guava` | https://commons.wikimedia.org/wiki/File:Guava_fruit.jpg | Amada44 | CC BY 3.0 | Guava, tek ürün |
| `img/yemek/musmula.webp` | `musmula` | https://commons.wikimedia.org/wiki/File:Mespilus-001.jpg | Amada44 | Kamu malı | Muşmula, tek ürün |
| `img/yemek/yenidunya.webp` | `yenidunya` | https://commons.wikimedia.org/wiki/File:Eriobotrya_japonica_Fruits.jpg | Dinkun Chen | CC BY-SA 4.0 | Yenidünya, tek ürün |
| `img/yemek/hindistan-cevizi-taze.webp` | `hindistan-cevizi-taze` | https://commons.wikimedia.org/wiki/File:Coconut_on_white_background.jpg | Filo gèn' | CC BY-SA 4.0 | Kırılmış taze hindistan cevizi, tek ürün |
| `img/yemek/kumkuat.webp` | `kumkuat` | https://commons.wikimedia.org/wiki/File:Kumquat-0245.jpg | David R. Tribble | CC BY-SA 3.0 | Kumkuat, tek ürün |
| `img/yemek/yildiz-meyvesi.webp` | `yildiz-meyvesi` | https://commons.wikimedia.org/wiki/File:Carambola_fruit.jpg | SMasters | CC BY-SA 3.0 | Bütün ve dilimlenmiş yıldız meyvesi, tek ürün |
| `img/yemek/dut.webp` | `dut` | https://commons.wikimedia.org/wiki/File:2021-06-08_14_24_53_White_Mulberry_fruit_along_Old_Dairy_Road_in_the_Franklin_Farm_section_of_Oak_Hill,_Fairfax_County,_Virginia.jpg | Famartin | CC BY-SA 4.0 | Dalında beyaz dut, tek ürün |
| `img/yemek/karadut.webp` | `karadut` | https://commons.wikimedia.org/wiki/File:Mulberry.jpg | Fanghong | CC BY 2.5 | Tabakta karadut, tek ürün |
| `img/yemek/papaya.webp` | `papaya` | https://commons.wikimedia.org/wiki/File:330Carica_papaya_seeds_01.jpg | Judgefloro | CC0 | Yarım papaya, tek ürün |
| `img/yemek/carkifelek.webp` | `carkifelek` | https://commons.wikimedia.org/wiki/File:Passiflora_edulis_fruit_on_white_background.jpg | Filo gèn' | CC BY-SA 4.0 | Yarım çarkıfelek meyveleri, tek ürün |
| `img/yemek/murver.webp` | `murver` | https://commons.wikimedia.org/wiki/File:20130817Sambucus_nigra2.jpg | AnRo0002 | CC0 | Mürver salkımı, tek ürün |
| `img/yemek/kizilcik.webp` | `kizilcik` | https://commons.wikimedia.org/wiki/File:20130819Kornelkirsche_Hockenheim4.jpg | AnRo0002 | CC0 | Kızılcık, tek ürün |
| `img/yemek/frenk-uzumu.webp` | `frenk-uzumu` | https://commons.wikimedia.org/wiki/File:20140627Ribes_rubrum1.jpg | AnRo0002 | CC0 | Kırmızı frenk üzümü salkımı, tek ürün |
| `img/yemek/frenk-uzumu-siyah.webp` | `frenk-uzumu-siyah` | https://commons.wikimedia.org/wiki/File:Black_currant_fruit.jpg | Paolo Neo | Kamu malı | Siyah frenk üzümü salkımı, tek ürün |
| `img/yemek/alic.webp` | `alic` | https://commons.wikimedia.org/wiki/File:Crataegus_monogyna_fruits111.jpg | Borealis55 | Kamu malı | Dalında alıç, tek ürün |
| `img/yemek/kusburnu.webp` | `kusburnu` | https://commons.wikimedia.org/wiki/File:35-234-5005_%D0%9A%D0%B2%D1%96%D1%82%D1%83%D1%87%D0%B0_%D0%B1%D0%B0%D0%BB%D0%BA%D0%B0_%D0%A8%D0%B8%D0%BF%D1%88%D0%B8%D0%BD%D0%B0_2.jpg | Константинъ Буркут | CC BY-SA 4.0 | Dalında kuşburnu, tek ürün |
| `img/yemek/pomelo.webp` | `pomelo` | https://commons.wikimedia.org/wiki/File:Citrus_grandis_-_Honey_White.jpg | Ananda | CC BY-SA 3.0 | Bütün ve yarım pomelo, tek ürün |
| `img/yemek/elma-yesil.webp` | `elma-yesil` | https://commons.wikimedia.org/wiki/File:The_Granny_Smith.jpg | Dmitry Makeev | CC BY-SA 4.0 | Yeşil elma (Granny Smith), tek ürün |
| `img/yemek/uzum-siyah.webp` | `uzum-siyah` | https://commons.wikimedia.org/wiki/File:USDA_Eat_Healthy_Food_Group_Gallery_serving_size_medium_bunch_purple_grapes.jpg | USDA | Kamu malı | Siyah üzüm salkımı, tek ürün |
| `img/yemek/can-erigi.webp` | `can-erigi` | https://commons.wikimedia.org/wiki/File:Rusticani_ancora_acerbi.jpg | Matteo Zandi | CC BY-SA 3.0 | Can eriği, tek ürün |
| `img/yemek/kuru-mango.webp` | `kuru-mango` | https://commons.wikimedia.org/wiki/File:%D0%9C%D0%B0%D0%BD%D0%B3%D0%BE_%D1%81%D1%83%D1%88%D0%B5%D0%BD%D0%BE%D0%B5.jpg | Pannet | CC BY-SA 4.0 | Kuru mango dilimleri, tek ürün |
| `img/yemek/goji-uzumu.webp` | `goji-uzumu` | https://commons.wikimedia.org/wiki/File:Red_medlar.jpeg | OttawaAC | CC BY-SA 3.0 | Goji üzümü, tek ürün |
| `img/yemek/kuru-erik.webp` | `kuru-erik` | https://commons.wikimedia.org/wiki/File:970718-DriedGoldenPlum-IMG_7527-2.jpg | Safa.daneshvar | CC BY-SA 4.0 | Sarı kuru erik, tek ürün |
| `img/yemek/kuru-yaban-mersini.webp` | `kuru-yaban-mersini` | https://commons.wikimedia.org/wiki/File:Dried_bilberries.jpeg | André Costa (WMSE) | CC BY-SA 3.0 | Kuru yaban mersini, tek ürün |
| `img/yemek/dut-pestili.webp` | `dut-pestili` | https://commons.wikimedia.org/wiki/File:Artvin-organik-urunleri-pestil-dogal-.jpg | Artvinorganikurunleri | CC BY-SA 4.0 | Dut pestili, tek ürün |
| `img/yemek/kuru-ananas.webp` | `kuru-ananas` | https://commons.wikimedia.org/wiki/File:Candied_pineapple_rings.jpg | Sebastian Koppehel | CC BY 4.0 | Kuru ananas halkaları, tek ürün |
| `img/yemek/kuru-visne.webp` | `kuru-visne` | https://commons.wikimedia.org/wiki/File:Dried_cherries.JPG | Geoff | CC BY-SA 3.0 | Tabakta kuru vişne, tek ürün |
| `img/yemek/meyve-salatasi.webp` | `meyve-salatasi` | https://commons.wikimedia.org/wiki/File:By_Carlos_Barretta_stk_002058_(11100618293).jpg | Zé Carlos Barretta | CC BY 2.0 | Beyaz kâsede meyve salatası, tam üstten |
| `img/yemek/cupcake.webp` | `cupcake` | https://commons.wikimedia.org/wiki/File:500px_photo_(192476401).jpeg | Sergio Suazo | CC0 | Kremalı cupcake'ler, tek ürün |
<!-- 120/tatli-meyve son -->
## "Tabağın dengesi" örnek tabağı (18 Aralık 2026, üçüncü sürüm: çizim)

`img/tabak-modeli.webp` (540 px, saydam zemin, ~25 KB), İlerleme > Beslenme'deki "Tabağın dengesi" kartında. Üretim: `python tools/tabak-cizim.py a --cikti img/tabak-modeli.webp`.

Kendi çizimimiz; dış kaynak ve lisans yok. Bölmeli beyaz tabak: sağ yarı salata, sol üst bulgur, sol alt ızgara tavuk. Yemekler birbirine ve duvara değmez; sos, çatal-bıçak ve süs yok.

Neden fotoğraf değil: kullanıcı ikinci sürümün fotoğrafını (Pexels 8051852) "çok karışık, yemekler üst üste binmiş" diye reddetti. Pexels, Unsplash ve Wikimedia Commons'ta (USDA MyPlate seti ve "Partition plates" kategorisi dahil) tam üstten, sade, yemekleri ayrık ve tabağı kesilmemiş bir fotoğraf bulunamadı. Adaylar eğikti, kalabalıktı ya da soslu ve çatal-bıçaklıydı. Koordinatörün yedek yolu uygulandı: foto-gerçekçi olmayan, yumuşak gölgeli ve dokulu çizim. Adaylar: `docs/tasarim/onay/diyetisyen/tabak-adaylar.jpg`.

## Kategori kapakları (1.20.1, 18 Aralık 2026)
`img/kategori/<kimlik>.webp` (16 dosya, 320 px, toplam ~360 KB) yeni indirilmiş görsel değil. Uygulamada zaten bulunan,
yukarıdaki bölümlerde kaynağı ve fotoğrafçısı yazılı zeminsiz yemek fotoğraflarından (`img/yemek/k/`; Wikimedia Commons
kamu malı, CC0 ve Pexels lisansı) ve kendi çizimlerimizden (`tur/` ile yazılanlar, `img/urun/tur/`) `tools/kategori-kapak.py` ile
kurulmuş temsilî kümelerdir. 22 Aralık: CC BY ve CC BY-SA fotoğraflar kapaklardan çıkarıldı, yerlerine kendi çizimlerimiz girdi. Her kapakta kullanılan fotoğraflar (dosya adı → yukarıdaki kayıt):

| Kategori | Fotoğraflar |
|---|---|
| Kahvaltılık | beyaz-peynir, recel-cilek, simit, menemen |
| Ekmek, unlu | misir-ekmegi, bazlama, simit |
| Ev yemekleri | kuru-fasulye, pirinc-pilavi, karniyarik |
| Salata ve bowl | humus, sezar-salata, coban-salata |
| Fast food | adana-durum, pizza-margarita, cheeseburger |
| Hazır yemek | manti, patates-kizartmasi, izgara-kofte |
| Atıştırmalık | karisik-kuruyemis, tur/gofret, tur/kurabiye-damla, cips |
| Tatlılar | sutlac, tur/tiramisu, baklava |
| Dondurma | waffle, dondurma |
| İçecekler | tur/icecek-kola, tur/icecek-karisik, tur/icecek-limonata, tur/icecek-soguk-cay |
| Süt, yoğurt | sut-tam-yagli, kefir, yogurt-tam-yagli |
| Peynir, salam | salam, gravyer, sucuk |
| Meyve, sebze | muz, domates, elma |
| Pilav, makarna | spagetti-bolonez, nohut-haslanmis, pirinc-pilavi |
| Sos, konserve | zeytinyagi, ketcap, tursu |
| Kafe zincirleri | tur/icecek-sutlu-kahve, muffin-cikolatali, tur/kruvasan |

## Tabağı yenilenen fotoğraflar (22 Aralık 2026)
Kullanıcı: "Zeytinyağlı enginar resmi ortalanmamış, yamuk tabak." Aşağıdaki fotoğraflarda yemek aynı fotoğraftandır; eğik çekilmiş kap düzleştirildi ya da yemek ortalanıp
`tools/gorsel-duzelt.py` ile çizilen düz bir tabağa alındı. Her görselde tek fotoğraf vardır; fotoğrafçı ve lisans yukarıdaki satırdaki gibi kalır, CC BY-SA olanların düzeltilmiş hâli de aynı lisanstadır.
Bu yemekler `tools/gorsel-hazirla.py` ile yeniden üretilirse ardından `tools/gorsel-duzelt.py` çalıştırılır.

`zeytinyagli-enginar`, `piyaz`, `babagannus`, `kizarmis-pilav`, `quesadilla-tavuklu`, `sulu-kofte`, `hamsi-tava`, `etli-taze-fasulye`, `zeytinyagli-taze-fasulye`, `bamya-etli`, `zeytinyagli-pirasa`, `yesil-mercimek-salatasi`, `tavuk-sis`, `mercimek-koftesi`, `levrek-bugulama`, `ispanak-kiymali`, `durum-doner-tavuk`, `meyve-salatasi`, `coban-salata`, `mercimek-corbasi`, `mucver`, `mantar-corbasi`, `lahana-sarmasi`, `mevsim-salata`, `yesil-mercimek-yemegi`, `kinoa-salatasi`, `krep`, `omlet-peynirli`, `sebze-corbasi`, `pizza-margarita`, `humus`

## Tarif görselleri (22 Aralık 2026)
`img/tarif/<tarif>.webp` ve `img/tarif/k/<tarif>.webp` (72 tarif) yeni indirilmiş görsel değildir; ambalaj, marka ya da market fotoğrafı yoktur, CC BY-SA fotoğraf kullanılmadı.

- 66 pişmiş yemek (`TARIF_TABAK`): yemeğin kendisi tabakta. Tabağı `tools/tarif-tabak.py` çizer; içindekiler uygulamada zaten bulunan, kaynağı ve fotoğrafçısı yukarıda yazılı yemek fotoğraflarından (`img/yemek/`) kesilen parçalardır. Yemeğin gerçek fotoğrafı değildir, ekranda "temsilî" yazar. Hangi tabakta hangi kare var: `tools/tarif-tabak-kaynak.json`. Aynı yemeğin katalog kaydı da bu tabağı gösterir (`YEMEK_GORSELLERI`'nde `tarif:`).
- 6 çiğ yenen atıştırmalık (`TARIF_VITRIN`): yiyeceğin kendisi yan yana, `tools/tarif-vitrin.py`; ekranda "malzemeleri" yazar.

| Dosya | Yemek (`foods.js` id) | Kaynak sayfa | Fotoğrafçı | Lisans | Özgün boyut | Not |
|---|---|---|---|---|---|---|
| `img/yemek/elma-fistik-ezmesi.webp` | Elma dilimleri ve fıstık ezmesi (`elma-fistik-ezmesi`) | https://www.pexels.com/photo/red-and-orange-apple-fruit-102104/ ve https://www.pexels.com/photo/jar-with-peanut-butter-on-table-5149342/ | mali maeder ve ROMAN ODINTSOV | Pexels License | küme | `img/tarif/elma-fistik.webp` ile aynı |

## Paketli ürün görsellerinin fotoğrafları

Yemek kaydında yerini üretilen resme bırakan, ama paketli ürünün tür görselinde duran fotoğraflar.

| Dosya | Yemek | Kaynak sayfa | Fotoğrafçı | Lisans | Not |
|---|---|---|---|---|---|
| `img/urun/tur/corba-mercimek.webp` | Mercimek çorbası (`mercimek-corbasi`) | https://www.pexels.com/photo/delicious-red-lentil-soup-with-croutons-and-lemon-40135526/ | mehmetakifarts | Pexels License | 4785×3840 | Kruton kâsesi ve kaşık kadraj dışında kaldı |
| `img/urun/tur/borek.webp` | `ispanakli-borek` | https://www.pexels.com/photo/freshly-baked-spiral-savory-pie-with-seeds-36070856/ | Nur Tok | Pexels License | Aynı fotoğrafçının ıspanaklı peynirli börek serisi (36070855); tepsi kenarı kadraj dışı, daire börekten |
| `img/urun/tur/bulgur-pilavi.webp` | `bulgur-pilavi` | https://www.pexels.com/photo/healthy-bulgur-salad-on-white-plate-37146143/ | Melike | Pexels License | temsilî: fotoğrafta bulgur salatası |
| `img/urun/tur/imam-bayildi.webp` | `imam-bayildi` | https://www.pexels.com/photo/gourmet-roasted-eggplant-dish-with-herbs-38431254/ | Anat Landa | Pexels License | temsilî: fotoğrafta domates soslu közlenmiş patlıcan |
| `img/urun/tur/peynir-beyaz.webp` | `beyaz-peynir` | https://www.pexels.com/photo/dairy-food-cubes-on-plate-19460144/ | Patrick | Pexels License | Beyaz peynir (tam yağlı), tek ürün |
| `img/urun/tur/sucuk.webp` | `sucuk` | https://www.pexels.com/photo/cooked-food-on-round-ceramic-plate-7276769/ | Ahmed Bhutta | Pexels License | temsilî: fotoğrafta ızgara ince sucuk/sosis |
| `img/urun/tur/corba-domates.webp` | Domates çorbası (`domates-corbasi`) | https://www.pexels.com/photo/orange-soup-in-green-ceramic-bowl-12338625/ | Özlem | Pexels License | 2592×4608 | Pexels açıklaması "creamy tomato soup" |
| `img/urun/tur/corba-tavuk.webp` | `tavuk-suyu-corba` | https://www.pexels.com/photo/noodles-with-soup-in-a-bowl-9044318/ | Rafał Nawrocki | Pexels License | Beyaz kâsede şehriyeli tavuk suyu çorbası, tam üstten |
| `img/urun/tur/corba-yayla.webp` | `yayla-corbasi` | https://www.pexels.com/photo/hot-soup-on-red-ceramic-bowl-4669274/ | Denys Gromov | Pexels License | Kırmızı kâsede yoğurtlu çorba, tam üstten |
| `img/urun/tur/corba-mantar.webp` | `mantar-corbasi` | https://www.pexels.com/photo/a-bowl-of-mushroom-soup-5419047/ | Polina Tankilevitch | Pexels License | Beyaz kâsede kremalı mantar çorbası, tam üstten |
| `img/urun/tur/kuru-fasulye.webp` | `kuru-fasulye` | https://www.pexels.com/photo/stout-with-beans-in-white-bowl-10468384/ | Jenny Sirimis | Pexels License | Beyaz tabakta kuru fasulye, tam üstten |
| `img/urun/tur/nohut-yemegi.webp` | `nohut-yemegi` | https://www.pexels.com/photo/chickpeas-in-white-ceramic-bowl-12896844/ | Denis Liendo | Pexels License | temsilî: fotoğrafta mantarlı nohut |
| `img/urun/tur/humus.webp` | `humus` | https://www.pexels.com/photo/creamy-hummus-with-chickpeas-and-crackers-30312756/ | Ruken Kobatan | Pexels License | Kâsede nohutlu humus, tam üstten |
| `img/urun/tur/haydari.webp` | `haydari` | https://www.pexels.com/photo/a-bowl-of-yogurt-with-olives-and-mint-leaves-14930619/ | Shameel mukkath | Pexels License | Kâsede naneli süzme yoğurt, tam üstten |
| `img/urun/tur/barbunya.webp` | `barbunya` | https://www.pexels.com/photo/baked-beans-with-meat-19870148/ | Boryslav Shoot | Pexels License | temsilî: fotoğrafta etli kuru fasulye |
| `img/urun/tur/tursu.webp` | `tursu` | https://www.pexels.com/photo/close-up-photo-of-pickles-on-a-glass-jar-8599636/ | Polina Tankilevitch | Pexels License | Turşu (karışık), tek ürün |
| `img/urun/tur/jambon.webp` | `hindi-fume` | https://www.pexels.com/photo/sliced-meat-on-white-background-5491290/ | Adonyi Gábor | Pexels License | temsilî: fotoğrafta dilimli füme et |
| `img/urun/tur/icli-kofte.webp` | `icli-kofte` | https://www.pexels.com/photo/fried-kibbeh-on-plate-with-sauce-on-bowl-11842176/ | eat kubba | Pexels License | temsilî: fotoğrafta Orta Doğu usulü kibbeh |
| `img/urun/tur/hunkar-begendi.webp` | `hunkar-begendi` | https://unsplash.com/photos/a-white-plate-topped-with-mashed-potatoes-and-meat-j259XKsLvgI | Cosmin Ursea | Unsplash License | temsilî: fotoğrafta püre üstünde mantarlı et yahnisi |
| `img/urun/tur/yaprak-sarma.webp` | Zeytinyağlı yaprak sarma (`zeytinyagli-sarma`) | https://www.pexels.com/photo/delicious-turkish-stuffed-grape-leaves-with-lemon-slice-31928139/ | Hilal Bülbül | Pexels License | 4160×6240 | Tabak fotoğrafın sağ kenarına değiyor; daire kenar desenini biraz kırpıyor |
| `img/urun/tur/manti.webp` | `manti` | https://www.pexels.com/photo/dumplings-with-sauce-on-plate-8415382/ | Rumeysa | Pexels License | Beyaz tabakta yoğurtlu ve soslu mantı, tam üstten |
| `img/urun/tur/cig-kofte.webp` | `cig-kofte` | https://www.pexels.com/photo/traditional-turkish-cig-kofte-platter-with-garnish-38163965/ | Gözde Z. | Pexels License | Tabakta çiğ köfte, ortada limon ve nane, tam üstten |
| `img/urun/tur/patates-kizartmasi.webp` | `patates-kizartmasi` | https://www.pexels.com/photo/crispy-french-fries-on-white-plate-32986485/ | J KREATOR | Pexels License | Beyaz tabakta patates kızartması, tam üstten |
| `img/urun/tur/makarna-domatesli.webp` | `makarna-salcali` | https://www.pexels.com/photo/a-bowl-of-delicious-penne-pasta-topped-with-grated-cheese-5419339/ | Polina Tankilevitch | Pexels License | Kâsede domates soslu penne makarna, tam üstten |
| `img/urun/tur/pirinc-pilavi.webp` | `pirinc-pilavi` | https://www.pexels.com/photo/white-rice-in-bowl-with-green-onions-top-view-30635681/ | IARA MELO | Pexels License | Beyaz kâsede pirinç pilavı, yeşil soğanla, tam üstten |
| `img/urun/tur/peynir-kasar.webp` | `kasar-peyniri` | https://www.pexels.com/photo/cheese-in-paper-24871698/ | Arda Anil | Pexels License | temsilî: fotoğrafta delikli sarı peynir |
| `img/urun/tur/sushi.webp` | `california-roll` | https://www.pexels.com/photo/sushi-roll-on-white-ceramic-plate-10692544/ | Yang Hao | Pexels License | 1.20.1 ad ve görsel uyumu; Siyah zemin üstünde beyaz tabak; tabak eğik açıdan, nesne olarak tabakla birlikte kesilebilir. |
| `img/urun/tur/menemen.webp` | `menemen` | https://www.pexels.com/photo/food-in-a-stainless-pot-3904924/ | Engin Akyurt | Pexels License | Çelik sahanda menemen, tam üstten |
| `img/urun/tur/salam.webp` | `salam` | https://www.pexels.com/photo/artistic-plate-of-salami-on-red-background-39718934/ | Valentin Ivantsov | Pexels License | Tabakta dilim salam, tam üstten |
| `img/urun/tur/tereyagi.webp` | `tereyagi` | https://www.pexels.com/photo/sliced-butter-in-white-ceramic-bowl-10165696/ | Vladimír Sládek | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/urun/tur/bazlama.webp` | `bazlama` | https://www.pexels.com/photo/stack-of-bread-17991832/ | Ana Palade | Pexels License | Üst üste bazlamalar |
| `img/urun/tur/siyah-zeytin.webp` | `siyah-zeytin` | https://www.pexels.com/photo/kalamata-olives-in-white-bowl-on-marble-surface-34874684/ | Rene Strgar | Pexels License | Siyah zeytin, tek ürün |
| `img/urun/tur/bal.webp` | `pekmez` | https://www.pexels.com/photo/close-up-photo-of-a-honey-syrup-in-glass-jar-12833199/ | Jvalenciazz Jhon | Pexels License | temsilî: fotoğrafta bal şurubu (pekmez daha koyu) |
| `img/urun/tur/findik-kremasi.webp` | `findik-kremasi` | https://www.pexels.com/photo/bread-nuts-and-sweet-cream-24377088/ | Fatih Doğrul | Pexels License | Fındık kreması (kakaolu), tek ürün |
| `img/urun/tur/pastirma.webp` | `pastirma` | https://www.pexels.com/photo/close-up-of-pastirma-beef-26857766/ | Osman Arabacı | Pexels License | Pastırma, tek ürün |
| `img/urun/tur/fistik-ezmesi.webp` | `fistik-ezmesi` | https://www.pexels.com/photo/jar-with-peanut-butter-on-table-5149342/ | ROMAN ODINTSOV | Pexels License | Fıstık ezmesi, tek ürün |
| `img/urun/tur/granola.webp` | `granola` | https://www.pexels.com/photo/mixed-cereals-in-glass-bowls-5203504/ | Gilmer Diaz Estela | Pexels License | Granola, tek ürün |
| `img/urun/tur/yesil-zeytin.webp` | `yesil-zeytin` | https://www.pexels.com/photo/green-olives-in-white-bowls-on-dark-background-29204840/ | Renee B | Pexels License | Kâsede yeşil zeytin, tam üstten |
| `img/urun/tur/krem-peynir.webp` | `krem-peynir` | https://www.pexels.com/photo/bun-with-creamy-cheese-and-mint-4198021/ | kaboompics | Pexels License | temsilî: fotoğrafta kraker üstünde krem peynir |
| `img/urun/tur/baklava.webp` | Baklava, fıstıklı (`baklava`) | https://www.pexels.com/photo/turkish-tea-and-baklava-20202751/ | Sarah Al-Ameri | Pexels License | 3200×2133 indirildi | G2b-a: fıstıklı havuç dilimi; tabak fotoğrafın altına yakın, daire kenarın biraz içinden. İndirme 6 Aralık 2026 |
| `img/urun/tur/muhallebi.webp` | `muhallebi` | https://www.pexels.com/photo/top-view-of-creamy-desserts-with-pistachios-20692141/ | Zehra Yılmaz | Pexels License | Kâsede fıstıklı muhallebi, tam üstten |
| `img/urun/tur/puding-cikolatali.webp` | `puding` | https://www.pexels.com/photo/cup-of-yummy-chocolate-dessert-served-on-wooden-surface-4940755/ | Maria Orlova | Pexels License | temsilî: fotoğrafta kapta çikolatalı tatlı |
| `img/urun/tur/profiterol.webp` | `profiterol` | https://www.pexels.com/photo/plate-with-sweet-snack-with-chocolate-sauce-20545324/ | Nadin Sh | Pexels License | Çikolata soslu üç profiterol; hafif eğik çekim, tabaktan ayrılıp kadraja alındı (7 Aralık, `tools/tabak-doldur.py`) |
| `img/urun/tur/salep.webp` | `salep` | https://www.pexels.com/photo/cozy-autumn-coffee-with-cinnamon-sticks-30707095/ | elif tas | Pexels License | temsilî: fotoğrafta tarçınlı sıcak içecek |
| `img/urun/tur/cikolata-sutlu.webp` | `cikolata-sutlu` | https://www.pexels.com/photo/brown-chocolate-bars-on-a-white-surface-4113290/ | alleksana | Pexels License | Çikolata (sütlü), tek ürün |
| `img/urun/tur/cikolata-bitter.webp` | `cikolata-bitter` | https://www.pexels.com/photo/chocolate-bars-on-white-background-6167331/ | Vie Studio | Pexels License | Çikolata (bitter %70), tek ürün |
| `img/urun/tur/dondurma-orman.webp` | `dondurma` | https://www.pexels.com/photo/sweet-ice-cream-on-ceramic-bowl-8104733/ | solod_sha Content creator | Pexels License | Kâsede dondurma ve ahududu, tam üstten |
| `img/urun/tur/lokum.webp` | `lokum` | https://www.pexels.com/photo/biscuits-and-sweets-on-brown-wooden-table-6184992/ | Mahmood Zaraei | Pexels License | Pudra şekerli lokum, tek ürün |
| `img/urun/tur/lokum-fistikli.webp` | `lokum-fistikli` | https://www.pexels.com/photo/close-up-of-turkish-lokum-17255815/ | Ali Dashti | Pexels License | Fıstıklı lokum, tek ürün |
| `img/urun/tur/boza.webp` | `boza` | https://www.pexels.com/photo/milk-cocktail-sprinkled-with-cinnamon-22882578/ | Fernando Capetillo | Pexels License | temsilî: fotoğrafta tarçınlı koyu içecek |
| `img/urun/tur/waffle.webp` | `waffle-sade` | https://www.pexels.com/photo/golden-belgian-waffle-on-white-background-32123671/ | Markus Winkler | Pexels License | 1.20.1 ad ve görsel uyumu; Liège tipi tek waffle, sos ve meyve yok. |
| `img/urun/tur/dondurma-cikolatali.webp` | `dondurma-cikolatali` | https://www.pexels.com/photo/ice-cream-in-bowl-9227710/ | DS stories | Pexels License | 1.20.1 ad ve görsel uyumu; Bej sade zemin. |
| `img/urun/tur/dondurma-sade.webp` | `dondurmali-waffle` | https://www.pexels.com/photo/waffle-on-white-ceramic-plate-9592625/ | April Miyako | Pexels License | 1.20.1 ad ve görsel uyumu; cam kâsenin kulpu tabak kenarından biraz taşıyor |
| `img/urun/tur/dondurma-fistikli.webp` | `dondurma-fistikli` | https://www.pexels.com/photo/delicious-pistachio-ice-cream-in-ceramic-bowl-39641643/ | Valeria Boltneva | Pexels License | 1.20.1 ad ve görsel uyumu; koyu ahşap sade zemin; dondurma rengi açık, fıstık parçaları belirgin |
| `img/urun/tur/kek-mozaik.webp` | `mermer-kek` | https://www.pexels.com/photo/delicious-chocolate-and-vanilla-marble-cake-slice-34360287/ | Plus Minus | Pexels License | 1.20.1 ad ve görsel uyumu; Üstü çikolata kaplı; arka planda bulanık başka bir hamur işi var, dilim keskin ve tam. |
| `img/urun/tur/kurabiye-yulafli.webp` | `kurabiye-yulafli` | https://www.pexels.com/photo/close-up-photo-of-an-oatmeal-cookie-with-raisins-8837035/ | Terrance Barksdale | Pexels License | 1.20.1 ad ve görsel uyumu; Önde tek kurabiye, arkasında ikinci kurabiyenin kenarı görünür; zemin düz siyah. |
| `img/urun/tur/kurabiye-zencefilli.webp` | `zencefilli-kurabiye` | https://www.pexels.com/photo/delicious-gingerbread-snowflake-cookie-with-white-icing-41565459/ | A G | Pexels License | 1.20.1 ad ve görsel uyumu |
| `img/urun/tur/kurabiye-kakaolu.webp` | `kurabiye-kakaolu` | https://www.pexels.com/photo/stack-of-delicious-homemade-chocolate-cookies-30957062/ | Tomris | Pexels License | 1.20.1 ad ve görsel uyumu; Altı kurabiyelik küçük yığın; zemin düz açık gri. |
| `img/urun/tur/brownie.webp` | `brownie` | https://commons.wikimedia.org/wiki/File:Brownie_(1).jpg | Renee Comet (Photographer) | Kamu malı | Bir dilim brownie, tek ürün |
| `img/urun/tur/kek-kakaolu.webp` | `muffin-cikolatali` | https://commons.wikimedia.org/wiki/File:02116jfMuffins_in_Philippinesfvf_06.jpg | Judgefloro | CC0 | Çikolatalı muffin, tek ürün |
| `img/urun/tur/pizza-karisik.webp` | `pizza-karisik` | https://www.pexels.com/photo/pizza-on-plate-18637736/ | Alper Tunga Danyıldız | Pexels License | Tabakta karışık pizza, tam üstten |
| `img/urun/tur/pizza-margarita.webp` | `pizza-margarita` | https://www.pexels.com/photo/homemade-pizza-against-wooden-boards-24786266/ | Rene Strgar | Pexels License | Ahşap tabakta margarita pizza, tam üstten |
| `img/urun/tur/nugget.webp` | `tavuk-nugget` | https://www.pexels.com/photo/fried-meat-with-a-bowl-of-dipping-sauce-20535805/ | Nadin Sh | Pexels License | Siyah tabakta tavuk nugget ve ketçap, tam üstten |
| `img/urun/tur/ekmek-beyaz.webp` | `beyaz-ekmek` | https://www.pexels.com/photo/stack-of-bread-slices-19953729/ | Tika Sofyan | Pexels License | malzeme setiyle aynı fotoğraf |
| `img/urun/tur/ekmek-tam-bugday.webp` | `tam-bugday-ekmek` | https://www.pexels.com/photo/two-slices-of-brown-bread-on-a-white-surface-8599727/ | Polina Tankilevitch | Pexels License | İki dilim tam buğday ekmeği |
| `img/urun/tur/ekmek-cavdar.webp` | `cavdar-ekmek` | https://www.pexels.com/photo/a-brown-bread-on-white-surface-8599726/ | Polina Tankilevitch | Pexels License | Bir dilim çavdar ekmeği |
| `img/urun/tur/grissini.webp` | `galeta` | https://www.pexels.com/photo/snacks-on-a-glass-container-10838787/ | Polverini Lian | Pexels License | Bardakta susamlı galeta, tek ürün |
| `img/urun/tur/lavas.webp` | `lavas` | https://www.pexels.com/photo/two-corn-tortillas-on-a-striped-background-31009742/ | Brunxs | Pexels License | temsilî: fotoğrafta mısır tortillası |

## Yapay zekâ ile üretilen yemek resimleri

Bu resimler fotoğraf değildir. Uygulamanın sahibi 25 Aralık 2026'dan başlayarak Gemini'de tek takımla üretti (mat gri tabak, taş kâse, bakır sahan); `tools/tabak-kirp.py` tabağı kareden kesti, ölçeğini ve gölgesini sete uydurdu. İstek metinleri: `tools/gorsel-istek.mjs`. Uygulamada kapakta "temsilî" yazar.

| Dosya | Yemek (`foods.js` id) | Kaynak sayfa | Üreten | Lisans | Not |
|---|---|---|---|---|---|
| `img/yemek/yumurta-rafadan.webp` | `yumurta-rafadan` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede rafadan yumurta |
| `img/yemek/yumurta-kayisi.webp` | `yumurta-kayisi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede kayısı yumurta |
| `img/yemek/haslanmis-yumurta.webp` | `haslanmis-yumurta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede haşlanmış yumurta |
| `img/yemek/yumurta-beyazi.webp` | `yumurta-beyazi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede haşlanmış yumurta beyazı |
| `img/yemek/hindi-gogsu.webp` | `hindi-gogsu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Dilimlenmiş ızgara hindi göğsü, tam üstten |
| `img/yemek/nohutlu-tavuklu-pilav.webp` | `nohutlu-tavuklu-pilav` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Nohutlu tavuklu pilav, tam üstten; aynı resim: `tavuklu-pilav-ev` |
| `img/yemek/pogaca-kasarli.webp` | `pogaca-kasarli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada kaşarlı poğaça; aynı resim: `simit-sarayi-pogaca-kasarli`, `starbucks-kasarli-pogaca` |
| `img/yemek/pogaca-zeytinli.webp` | `pogaca-zeytinli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada zeytinli poğaça |
| `img/yemek/acma.webp` | `acma` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada açma; aynı resim: `simit-sarayi-acma` |
| `img/yemek/mihlama.webp` | `mihlama` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Bakır sahanda mıhlama |
| `img/yemek/simit.webp` | `simit` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada simit; aynı resim: `simit-sarayi-simit` |
| `img/yemek/pisi.webp` | `pisi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada pişi |
| `img/yemek/biftek-balkabagi.webp` | `biftek-balkabagi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Balkabağı püreli biftek, arpacık soğan ve havuçla, tam üstten |
| `img/yemek/mercimek-corbasi.webp` | `mercimek-corbasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede mercimek çorbası |
| `img/yemek/pogaca-sade.webp` | `pogaca-sade` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada sade poğaça |
| `img/yemek/pogaca-peynirli.webp` | `pogaca-peynirli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada peynirli poğaça; aynı resim: `kahve-dunyasi-peynirli-pogaca`, `starbucks-tahilli-peynirli-pogaca` |
| `img/yemek/tost-kasarli.webp` | `tost-kasarli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada kaşarlı tost |
| `img/yemek/yumurta-cirpma.webp` | `yumurta-cirpma` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Bakır sahanda çırpılmış yumurta |
| `img/yemek/bal-kaymak-tabagi.webp` | `bal-kaymak-tabagi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede bal kaymak tabağı |
| `img/yemek/kahvalti-tabagi.webp` | `kahvalti-tabagi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kahvaltı tabağı, tam üstten |
| `img/yemek/cilbir.webp` | `cilbir` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede çılbır |
| `img/yemek/omlet-mantarli.webp` | `omlet-mantarli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mantarlı omlet, tam üstten |
| `img/yemek/sigara-boregi.webp` | `sigara-boregi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada sigara böreği |
| `img/yemek/kiymali-yumurta.webp` | `kiymali-yumurta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Bakır sahanda kıymalı yumurta |
| `img/yemek/sosisli-yumurta.webp` | `sosisli-yumurta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Bakır sahanda sosisli yumurta |
| `img/yemek/murtuga.webp` | `murtuga` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Bakır sahanda murtuğa, tam üstten |
| `img/yemek/ayvalik-tostu.webp` | `ayvalik-tostu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada ayvalık tostu |
| `img/yemek/pankek.webp` | `pankek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada sade pankek |
| `img/yemek/acuka.webp` | `acuka` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede acuka |
| `img/yemek/kiymali-borek.webp` | `kiymali-borek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kıymalı börek, tam üstten |
| `img/yemek/patatesli-borek.webp` | `patatesli-borek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Patatesli börek, tam üstten |
| `img/yemek/ispanakli-borek.webp` | `ispanakli-borek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ispanaklı börek, tam üstten |
| `img/yemek/su-boregi.webp` | `su-boregi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada su böreği |
| `img/yemek/kol-boregi-ispanakli.webp` | `kol-boregi-ispanakli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ispanaklı kol böreği, tam üstten |
| `img/yemek/boyoz.webp` | `boyoz` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada boyoz |
| `img/yemek/gozleme-patatesli.webp` | `gozleme-patatesli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Patatesli gözleme, tam üstten |
| `img/yemek/gozleme-ispanakli.webp` | `gozleme-ispanakli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ispanaklı gözleme, tam üstten |
| `img/yemek/gozleme-kiymali.webp` | `gozleme-kiymali` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kıymalı gözleme, tam üstten |
| `img/yemek/tavuk-gogsu-izgara.webp` | `tavuk-gogsu-izgara` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Izgara tavuk göğsü, tam üstten |
| `img/yemek/tavuk-but-derili.webp` | `tavuk-but-derili` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Fırında tavuk but, tam üstten |
| `img/yemek/tavuk-pirzola.webp` | `tavuk-pirzola` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tavuk pirzola, tam üstten |
| `img/yemek/tavuk-kofte.webp` | `tavuk-kofte` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Izgara tavuk köfte, tam üstten |
| `img/yemek/tavuk-sinitzel.webp` | `tavuk-sinitzel` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tavuk şinitzel, tam üstten |
| `img/yemek/doner-et.webp` | `doner-et` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Et döner, tam üstten |
| `img/yemek/iskender.webp` | `iskender` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | İskender, tam üstten |
| `img/yemek/tas-kebabi.webp` | `tas-kebabi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tas kebabı ve pilav, tam üstten |
| `img/yemek/ezogelin.webp` | `ezogelin` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede ezogelin çorbası |
| `img/yemek/dugun-corbasi.webp` | `dugun-corbasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede düğün çorbası |
| `img/yemek/iskembe-corbasi.webp` | `iskembe-corbasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede işkembe çorbası |
| `img/yemek/kelle-paca.webp` | `kelle-paca` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede kelle paça çorbası |
| `img/yemek/karalahana-corbasi.webp` | `karalahana-corbasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede karalahana çorbası |
| `img/yemek/yuvalama.webp` | `yuvalama` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede yuvalama |
| `img/yemek/lebeniye.webp` | `lebeniye` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede lebeniye |
| `img/yemek/ayran-asi.webp` | `ayran-asi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede ayran aşı |
| `img/yemek/balik-corbasi.webp` | `balik-corbasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede balık çorbası |
| `img/yemek/haslama-et.webp` | `haslama-et` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede patatesli et haşlama |
| `img/yemek/tavuk-haslama.webp` | `tavuk-haslama` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede patatesli tavuk haşlama |
| `img/yemek/anali-kizli.webp` | `anali-kizli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede analı kızlı |
| `img/yemek/hamsi-tava.webp` | `hamsi-tava` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Hamsi tava, tam üstten |
| `img/yemek/hamsi-izgara.webp` | `hamsi-izgara` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Izgara hamsi, tam üstten |
| `img/yemek/palamut-izgara.webp` | `palamut-izgara` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Izgara palamut, tam üstten |
| `img/yemek/uskumru-izgara.webp` | `uskumru-izgara` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Izgara uskumru, tam üstten |
| `img/yemek/levrek-bugulama.webp` | `levrek-bugulama` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Levrek buğulama, tam üstten |
| `img/yemek/somon-fume.webp` | `somon-fume` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Somon füme, tam üstten |
| `img/yemek/mezgit-tava.webp` | `mezgit-tava` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mezgit tava, tam üstten |
| `img/yemek/imam-bayildi.webp` | `imam-bayildi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | İmam bayıldı, tam üstten |
| `img/yemek/turlu.webp` | `turlu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabakta etli türlü |
| `img/yemek/zeytinyagli-kereviz.webp` | `zeytinyagli-kereviz` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytinyağlı kereviz, tam üstten |
| `img/yemek/kuru-fasulye-etli.webp` | `kuru-fasulye-etli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede etli kuru fasulye |
| `img/yemek/bulgur-pilavi.webp` | `bulgur-pilavi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Domatesli bulgur pilavı, tam üstten |
| `img/yemek/makarna-sade.webp` | `makarna-sade` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Sade makarna, tam üstten; aynı resim: `makarna-tam-bugday` |
| `img/yemek/eriste.webp` | `eriste` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tereyağlı erişte, tam üstten |
| `img/yemek/sehriyeli-pilav.webp` | `sehriyeli-pilav` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta şehriyeli pirinç pilavı |
| `img/yemek/et-guvec.webp` | `et-guvec` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Toprak kapta et güveç, tam üstten |
| `img/yemek/orman-kebabi.webp` | `orman-kebabi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Orman kebabı, tam üstten |
| `img/yemek/nohutlu-pilav.webp` | `nohutlu-pilav` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Nohutlu pilav, tam üstten |
| `img/yemek/kadinbudu-kofte.webp` | `kadinbudu-kofte` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kadınbudu köfte, tam üstten |
| `img/yemek/hasanpasa-kofte.webp` | `hasanpasa-kofte` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Hasanpaşa köfte, tam üstten |
| `img/yemek/sis-kofte.webp` | `sis-kofte` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Şiş köfte, tam üstten |
| `img/yemek/kuzu-incik.webp` | `kuzu-incik` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kuzu incik, tam üstten |
| `img/yemek/kayseri-yaglama.webp` | `kayseri-yaglama` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kayseri yağlaması, tam üstten |
| `img/yemek/keskek.webp` | `keskek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Keşkek, tam üstten |
| `img/yemek/tirit.webp` | `tirit` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tirit, tam üstten |
| `img/yemek/karalahana-sarmasi.webp` | `karalahana-sarmasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Karalahana sarması, tam üstten |
| `img/yemek/tokat-kebabi.webp` | `tokat-kebabi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tokat kebabı, tam üstten |
| `img/yemek/kabak-cicegi-dolmasi.webp` | `kabak-cicegi-dolmasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kabak çiçeği dolması, tam üstten |
| `img/yemek/beyaz-peynir.webp` | `beyaz-peynir` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada tam yağlı beyaz peynir; aynı resim: `beyaz-peynir-light`, `ezine-peyniri` |
| `img/yemek/tulum-peyniri.webp` | `tulum-peyniri` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada tulum peyniri |
| `img/yemek/irmik-helvasi.webp` | `irmik-helvasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Çam fıstıklı irmik helvası, tam üstten |
| `img/yemek/un-helvasi.webp` | `un-helvasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Un helvası, tam üstten |
| `img/yemek/kabak-dolmasi.webp` | `kabak-dolmasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kabak dolması, tam üstten |
| `img/yemek/pideli-kofte.webp` | `pideli-kofte` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Pideli köfte, tam üstten |
| `img/yemek/sucuk.webp` | `sucuk` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada sucuk |
| `img/yemek/cheeseburger.webp` | `cheeseburger` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada cheeseburger |
| `img/yemek/yarim-ekmek-doner.webp` | `yarim-ekmek-doner` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada yarım ekmek döner |
| `img/yemek/kokorec.webp` | `kokorec` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada yarım ekmek kokoreç |
| `img/yemek/kofte-ekmek.webp` | `kofte-ekmek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada köfte ekmek |
| `img/yemek/tavuk-burger.webp` | `tavuk-burger` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada çıtır tavuk burger |
| `img/yemek/adana-durum.webp` | `adana-durum` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada Adana dürüm; aynı resim: `urfa-durum` |
| `img/yemek/cig-kofte-durum.webp` | `cig-kofte-durum` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada çiğ köfte dürüm |
| `img/yemek/islak-hamburger.webp` | `islak-hamburger` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada iki küçük ıslak hamburger |
| `img/yemek/kumru.webp` | `kumru` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada kumru |
| `img/yemek/sosisli-sandvic.webp` | `sosisli-sandvic` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada sosisli sandviç |
| `img/yemek/yayla-corbasi.webp` | `yayla-corbasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede yayla çorbası |
| `img/yemek/tavuk-suyu-corba.webp` | `tavuk-suyu-corba` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede şehriyeli tavuk suyu çorbası |
| `img/yemek/domates-corbasi.webp` | `domates-corbasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede kaşarlı domates çorbası |
| `img/yemek/tarhana.webp` | `tarhana` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede tarhana çorbası |
| `img/yemek/sebze-corbasi.webp` | `sebze-corbasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede sebze çorbası |
| `img/yemek/mantar-corbasi.webp` | `mantar-corbasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede mantar çorbası |
| `img/yemek/toyga-corbasi.webp` | `toyga-corbasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede toyga çorbası |
| `img/yemek/tutmac-corbasi.webp` | `tutmac-corbasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede tutmaç çorbası |
| `img/yemek/beyran.webp` | `beyran` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede beyran çorbası |
| `img/yemek/brokoli-corbasi.webp` | `brokoli-corbasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede brokoli çorbası |
| `img/yemek/kremali-tavuk-corbasi.webp` | `kremali-tavuk-corbasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede kremalı tavuk çorbası |
| `img/yemek/balkabagi-corbasi.webp` | `balkabagi-corbasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede bal kabağı çorbası |
| `img/yemek/patates-corbasi.webp` | `patates-corbasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede patates çorbası |
| `img/yemek/pirasa-corbasi.webp` | `pirasa-corbasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede pırasa çorbası |
| `img/yemek/misir-corbasi.webp` | `misir-corbasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede mısır çorbası |
| `img/yemek/sehriye-corbasi.webp` | `sehriye-corbasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede domatesli şehriye çorbası |
| `img/yemek/arabasi-corbasi.webp` | `arabasi-corbasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede arabaşı çorbası |
| `img/yemek/kuru-fasulye.webp` | `kuru-fasulye` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede etsiz kuru fasulye |
| `img/yemek/nohut-yemegi.webp` | `nohut-yemegi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede etsiz nohut yemeği |
| `img/yemek/etli-nohut.webp` | `etli-nohut` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede etli nohut |
| `img/yemek/yesil-mercimek-yemegi.webp` | `yesil-mercimek-yemegi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede yeşil mercimek yemeği |
| `img/yemek/etli-taze-fasulye.webp` | `etli-taze-fasulye` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede etli taze fasulye |
| `img/yemek/kiymali-bezelye.webp` | `kiymali-bezelye` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede kıymalı bezelye |
| `img/yemek/bamya-etli.webp` | `bamya-etli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede etli bamya |
| `img/yemek/etli-pirasa.webp` | `etli-pirasa` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede etli pırasa |
| `img/yemek/kapuska.webp` | `kapuska` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede kıymalı kapuska |
| `img/yemek/karnabahar-yemegi.webp` | `karnabahar-yemegi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede kıymalı karnabahar |
| `img/yemek/kiymali-patates.webp` | `kiymali-patates` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede kıymalı patates yemeği |
| `img/yemek/patates-yemegi.webp` | `patates-yemegi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede etsiz patates yemeği |
| `img/yemek/sulu-kofte.webp` | `sulu-kofte` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede patatesli sulu köfte |
| `img/yemek/izmir-kofte.webp` | `izmir-kofte` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede izmir köfte |
| `img/yemek/mantarli-tavuk.webp` | `mantarli-tavuk` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede mantarlı tavuk |
| `img/yemek/ispanak-kiymali.webp` | `ispanak-kiymali` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede kıymalı ıspanak |
| `img/yemek/humus.webp` | `humus` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta humus |
| `img/yemek/haydari.webp` | `haydari` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta haydari |
| `img/yemek/acili-ezme.webp` | `acili-ezme` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta acılı ezme |
| `img/yemek/babagannus.webp` | `babagannus` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta babagannuş |
| `img/yemek/muhammara.webp` | `muhammara` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta muhammara |
| `img/yemek/fava.webp` | `fava` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta fava |
| `img/yemek/ahtapot-salatasi.webp` | `ahtapot-salatasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta ahtapot salatası |
| `img/yemek/piyaz-tahinli.webp` | `piyaz-tahinli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta tahinli antalya piyazı |
| `img/yemek/barbunya.webp` | `barbunya` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta zeytinyağlı barbunya |
| `img/yemek/lahana-salatasi.webp` | `lahana-salatasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta lahana salatası |
| `img/yemek/coleslaw.webp` | `coleslaw` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta coleslaw |
| `img/yemek/girit-ezmesi.webp` | `girit-ezmesi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta girit ezmesi |
| `img/yemek/kopoglu.webp` | `kopoglu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta köpoğlu |
| `img/yemek/cerkez-tavugu.webp` | `cerkez-tavugu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta çerkez tavuğu |
| `img/yemek/topik.webp` | `topik` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta topik |
| `img/yemek/tarama.webp` | `tarama` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta tarama |
| `img/yemek/lakerda.webp` | `lakerda` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta lakerda |
| `img/yemek/levrek-marin.webp` | `levrek-marin` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta levrek marin |
| `img/yemek/atom-meze.webp` | `atom-meze` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta atom |
| `img/yemek/patlican-salatasi.webp` | `patlican-salatasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta közlenmiş patlıcan salatası |
| `img/yemek/tursu.webp` | `tursu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta karışık turşu |
| `img/yemek/rus-salatasi.webp` | `rus-salatasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta rus salatası |
| `img/yemek/semizotu-salatasi.webp` | `semizotu-salatasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta yoğurtlu semizotu salatası |
| `img/yemek/havuc-salatasi-yogurtlu.webp` | `havuc-salatasi-yogurtlu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta yoğurtlu havuç salatası |
| `img/yemek/pancar-salatasi.webp` | `pancar-salatasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta pancar salatası |
| `img/yemek/borulce-salatasi.webp` | `borulce-salatasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta zeytinyağlı börülce salatası |
| `img/yemek/patates-salatasi-mayonezli.webp` | `patates-salatasi-mayonezli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta mayonezli patates salatası |
| `img/yemek/makarna-salatasi-yogurtlu.webp` | `makarna-salatasi-yogurtlu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta yoğurtlu makarna salatası |
| `img/yemek/deniz-borulcesi.webp` | `deniz-borulcesi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta zeytinyağlı deniz börülcesi |
| `img/yemek/kozlenmis-biber-salatasi.webp` | `kozlenmis-biber-salatasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede közlenmiş biber salatası |
| `img/yemek/mutebbel.webp` | `mutebbel` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta mütebbel |
| `img/yemek/pembe-sultan.webp` | `pembe-sultan` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta pembe sultan |
| `img/yemek/kabak-borani.webp` | `kabak-borani` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta kabak borani |
| `img/yemek/zahter-salatasi.webp` | `zahter-salatasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta zahter salatası |
| `img/yemek/visneli-sarma.webp` | `visneli-sarma` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta vişneli yaprak sarma |
| `img/yemek/kuru-cacik.webp` | `kuru-cacik` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Yeşil tabakta kuru cacık |
| `img/yemek/istavrit-tava.webp` | `istavrit-tava` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta istavrit tava |
| `img/yemek/pide-kusbasili.webp` | `pide-kusbasili` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabakta kuşbaşılı pide |
| `img/yemek/labne.webp` | `labne` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede labne |
| `img/yemek/hamsili-pilav.webp` | `hamsili-pilav` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabakta hamsili pilav |
| `img/yemek/lufer-izgara.webp` | `lufer-izgara` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabakta ızgara lüfer |
| `img/yemek/firin-tavuk-baget.webp` | `firin-tavuk-baget` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabakta soslu fırın tavuk baget |
| `img/yemek/tantuni.webp` | `tantuni` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada tantuni dürüm |
| `img/yemek/ispanak-pose-yumurta.webp` | `ispanak-pose-yumurta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabakta Ege usulü otlu çılbır |
| `img/yemek/kuskonmazli-levrek.webp` | `kuskonmazli-levrek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabakta kaparili çıtır levrek |
| `img/yemek/begendili-incik.webp` | `begendili-incik` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabakta beğendili dana incik |
| `img/yemek/portakalli-kinoa.webp` | `portakalli-kinoa` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede narenciyeli kinoa salatası |
| `img/yemek/mor-lahana-salatasi.webp` | `mor-lahana-salatasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede mor lahana salatası |
| `img/yemek/guc-kasesi.webp` | `guc-kasesi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kâsede tahin soslu antrikot kasesi |
| `img/yemek/tavuk-gogsu-cig.webp` | `tavuk-gogsu-cig` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabakta tavuk göğsü |
| `img/yemek/tavuk-but-cig.webp` | `tavuk-but-cig` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabakta tavuk but |
| `img/yemek/hindi-gogsu-cig.webp` | `hindi-gogsu-cig` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabakta hindi göğsü |
| `img/yemek/dana-kusbasi-cig.webp` | `dana-kusbasi-cig` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabakta dana kuşbaşı |
| `img/yemek/dana-kiyma-cig.webp` | `dana-kiyma-cig` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabakta dana kıyma |
| `img/yemek/somon-cig.webp` | `somon-cig` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabakta somon fileto |
| `img/yemek/mezgit-cig.webp` | `mezgit-cig` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabakta mezgit fileto |
| `img/yemek/hamsi-cig.webp` | `hamsi-cig` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabakta hamsi |
| `img/yemek/hindi-fume.webp` | `hindi-fume` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabakta hindi füme |
| `img/yemek/kuru-fasulye-haslanmis.webp` | `kuru-fasulye-haslanmis` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabakta haşlanmış kuru fasulye |
| `img/yemek/nohut-haslanmis.webp` | `nohut-haslanmis` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabakta haşlanmış nohut |
| `img/yemek/tavuk-gogsu-haslama.webp` | `tavuk-gogsu-haslama` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta haşlanmış tavuk göğsü |
| `img/yemek/tavuk-but-izgara.webp` | `tavuk-but-izgara` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta ızgara tavuk but |
| `img/yemek/tavuk-sis.webp` | `tavuk-sis` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta tavuk şiş |
| `img/yemek/izgara-kofte.webp` | `izgara-kofte` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta ızgara köfte |
| `img/yemek/karniyarik.webp` | `karniyarik` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta karnıyarık |
| `img/yemek/kuzu-sis.webp` | `kuzu-sis` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta kuzu şiş kebap |
| `img/yemek/cop-sis.webp` | `cop-sis` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta çöp şiş |
| `img/yemek/omlet-peynirli.webp` | `omlet-peynirli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta peynirli omlet |
| `img/yemek/hunkar-begendi.webp` | `hunkar-begendi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta hünkar beğendi |
| `img/yemek/icli-kofte.webp` | `icli-kofte` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta içli köfte |
| `img/yemek/kuzu-tandir.webp` | `kuzu-tandir` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta kuzu tandır |
| `img/yemek/cag-kebabi.webp` | `cag-kebabi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta cağ kebabı |
| `img/yemek/firin-sebze.webp` | `firin-sebze` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta fırında sebze |
| `img/yemek/ispanak-zeytinyagli.webp` | `ispanak-zeytinyagli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta zeytinyağlı ıspanak |
| `img/yemek/zeytinyagli-kabak.webp` | `zeytinyagli-kabak` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta zeytinyağlı kabak |
| `img/yemek/izgara-sebze.webp` | `izgara-sebze` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta ızgara sebze |
| `img/yemek/tavuk-kanat.webp` | `tavuk-kanat` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta ızgara tavuk kanat |
| `img/yemek/kinoa.webp` | `kinoa` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta haşlanmış kinoa |
| `img/yemek/patlican-kebap.webp` | `patlican-kebap` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta patlıcan kebap |
| `img/yemek/urfa-kebap.webp` | `urfa-kebap` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta urfa kebap |
| `img/yemek/alabalik-izgara.webp` | `alabalik-izgara` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta ızgara alabalık |
| `img/yemek/levrek-izgara.webp` | `levrek-izgara` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta ızgara levrek |
| `img/yemek/cipura-izgara.webp` | `cipura-izgara` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta ızgara çipura |
| `img/yemek/biber-dolma.webp` | `biber-dolma` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta etli biber dolması |
| `img/yemek/zeytinyagli-sarma.webp` | `zeytinyagli-sarma` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta zeytinyağlı yaprak sarma |
| `img/yemek/makarna-salcali.webp` | `makarna-salcali` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta salçalı makarna |
| `img/yemek/omlet-sade.webp` | `omlet-sade` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta sade omlet |
| `img/yemek/tavuk-sote.webp` | `tavuk-sote` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta tavuk sote |
| `img/yemek/adana-kebap.webp` | `adana-kebap` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta adana kebap |
| `img/yemek/kiymali-makarna.webp` | `kiymali-makarna` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta kıymalı makarna |
| `img/yemek/dana-biftek.webp` | `dana-biftek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta ızgara dana biftek |
| `img/yemek/somon-izgara.webp` | `somon-izgara` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta ızgara somon |
| `img/yemek/patates-kizartmasi.webp` | `patates-kizartmasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta patates kızartması |
| `img/yemek/zeytinyagli-taze-fasulye.webp` | `zeytinyagli-taze-fasulye` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta zeytinyağlı taze fasulye |
| `img/yemek/musakka.webp` | `musakka` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta patlıcan musakka |
| `img/yemek/mucver.webp` | `mucver` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta mücver |
| `img/yemek/lahana-sarmasi.webp` | `lahana-sarmasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta etli lahana sarması |
| `img/yemek/kuzu-pirzola.webp` | `kuzu-pirzola` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta ızgara kuzu pirzola |
| `img/yemek/doner-tavuk.webp` | `doner-tavuk` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta tavuk döner |
| `img/yemek/cig-kofte.webp` | `cig-kofte` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta etsiz çiğ köfte |
| `img/yemek/tabule.webp` | `tabule` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta tabule |
| `img/yemek/patlican-kozlenmis.webp` | `patlican-kozlenmis` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta közlenmiş patlıcan |
| `img/yemek/coban-salata.webp` | `coban-salata` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta çoban salatası |
| `img/yemek/mevsim-salata.webp` | `mevsim-salata` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta mevsim salatası |
| `img/yemek/gavurdagi-salatasi.webp` | `gavurdagi-salatasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta gavurdağı salatası |
| `img/yemek/sezar-salata-tavuksuz.webp` | `sezar-salata-tavuksuz` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta tavuksuz sezar salata |
| `img/yemek/tavuklu-salata.webp` | `tavuklu-salata` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta ızgara tavuklu salata |
| `img/yemek/ton-balikli-salata.webp` | `ton-balikli-salata` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta ton balıklı salata |
| `img/yemek/akdeniz-salatasi.webp` | `akdeniz-salatasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta akdeniz salatası |
| `img/yemek/piyaz.webp` | `piyaz` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta piyaz |
| `img/yemek/patates-salatasi.webp` | `patates-salatasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta patates salatası |
| `img/yemek/kisir.webp` | `kisir` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta kısır |
| `img/yemek/yesil-mercimek-salatasi.webp` | `yesil-mercimek-salatasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta yeşil mercimek salatası |
| `img/yemek/zeytinyagli-pirasa.webp` | `zeytinyagli-pirasa` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta zeytinyağlı pırasa |
| `img/yemek/zeytinyagli-enginar.webp` | `zeytinyagli-enginar` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta zeytinyağlı enginar |
| `img/yemek/zeytinyagli-bamya.webp` | `zeytinyagli-bamya` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta zeytinyağlı bamya |
| `img/yemek/zeytinyagli-taze-bakla.webp` | `zeytinyagli-taze-bakla` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta zeytinyağlı taze bakla |
| `img/yemek/zeytinyagli-biber-dolma.webp` | `zeytinyagli-biber-dolma` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta zeytinyağlı biber dolması |
| `img/yemek/domates-dolmasi.webp` | `domates-dolmasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta etli domates dolması |
| `img/yemek/kuru-patlican-dolmasi.webp` | `kuru-patlican-dolmasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta kuru patlıcan dolması |
| `img/yemek/etli-sarma.webp` | `etli-sarma` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta etli yaprak sarma |
| `img/yemek/saksuka.webp` | `saksuka` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta şakşuka |
| `img/yemek/patlican-kizartmasi.webp` | `patlican-kizartmasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta patlıcan kızartması |
| `img/yemek/kabak-kizartmasi.webp` | `kabak-kizartmasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta kabak kızartması |
| `img/yemek/biber-kizartmasi.webp` | `biber-kizartmasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta biber kızartması |
| `img/yemek/karnabahar-kizartmasi.webp` | `karnabahar-kizartmasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta karnabahar kızartması |
| `img/yemek/firin-patates.webp` | `firin-patates` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta fırın patates |
| `img/yemek/brokoli-yemegi.webp` | `brokoli-yemegi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta brokoli yemeği |
| `img/yemek/kabak-musakka.webp` | `kabak-musakka` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta kabak musakka |
| `img/yemek/ali-nazik.webp` | `ali-nazik` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta ali nazik kebap |
| `img/yemek/mercimek-koftesi.webp` | `mercimek-koftesi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta mercimek köftesi |
| `img/yemek/firin-makarna.webp` | `firin-makarna` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta beşamelli fırın makarna |
| `img/yemek/spagetti-bolonez.webp` | `spagetti-bolonez` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta spagetti bolonez |
| `img/yemek/penne-arabiata.webp` | `penne-arabiata` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta penne arabiata |
| `img/yemek/fettuccine-alfredo.webp` | `fettuccine-alfredo` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta fettuccine alfredo |
| `img/yemek/makarna-pesto.webp` | `makarna-pesto` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta pesto soslu makarna |
| `img/yemek/lazanya.webp` | `lazanya` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta lazanya |
| `img/yemek/karbonara.webp` | `karbonara` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta spagetti karbonara |
| `img/yemek/kremali-tavuklu-makarna.webp` | `kremali-tavuklu-makarna` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta kremalı tavuklu makarna |
| `img/yemek/ic-pilav.webp` | `ic-pilav` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta iç pilav |
| `img/yemek/mercimekli-bulgur.webp` | `mercimekli-bulgur` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta mercimekli bulgur pilavı |
| `img/yemek/meyhane-pilavi.webp` | `meyhane-pilavi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta meyhane pilavı |
| `img/yemek/etli-pilav.webp` | `etli-pilav` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta etli pilav |
| `img/yemek/dalyan-kofte.webp` | `dalyan-kofte` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta dalyan köfte |
| `img/yemek/kuzu-ciger.webp` | `kuzu-ciger` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta kuzu ciğeri |
| `img/yemek/tavuk-gogsu-firin.webp` | `tavuk-gogsu-firin` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta fırında tavuk göğsü |
| `img/yemek/firin-tavuk-patates.webp` | `firin-tavuk-patates` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta fırında tavuk patates |
| `img/yemek/tavuk-kavurma.webp` | `tavuk-kavurma` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta tavuk kavurma |
| `img/yemek/cordon-bleu.webp` | `cordon-bleu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta tavuk cordon bleu |
| `img/yemek/cokertme-kebabi.webp` | `cokertme-kebabi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta çökertme kebabı |
| `img/yemek/karisik-kebap-tabagi.webp` | `karisik-kebap-tabagi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta karışık kebap tabağı |
| `img/yemek/sardalya-izgara.webp` | `sardalya-izgara` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta ızgara sardalya |
| `img/yemek/balik-kofte.webp` | `balik-kofte` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta balık köfte |
| `img/yemek/karides.webp` | `karides` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta ızgara karides |
| `img/yemek/kalamar-tava.webp` | `kalamar-tava` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta kalamar tava |
| `img/yemek/ahtapot-izgara.webp` | `ahtapot-izgara` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta ızgara ahtapot |
| `img/yemek/fish-and-chips.webp` | `fish-and-chips` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta balık ve patates kızartması |
| `img/yemek/patates-haslanmis.webp` | `patates-haslanmis` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta haşlanmış patates |
| `img/yemek/gozleme-peynirli.webp` | `gozleme-peynirli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta peynirli gözleme |
| `img/yemek/peynirli-borek.webp` | `peynirli-borek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta peynirli börek |
| `img/yemek/kol-boregi.webp` | `kol-boregi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta peynirli kol böreği |
| `img/yemek/pacanga-boregi.webp` | `pacanga-boregi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta paçanga böreği |
| `img/yemek/puf-boregi.webp` | `puf-boregi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta puf böreği |
| `img/yemek/talas-boregi.webp` | `talas-boregi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta talaş böreği |
| `img/yemek/kiymali-borek-tava.webp` | `kiymali-borek-tava` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta çiğ börek |
| `img/yemek/perde-pilavi.webp` | `perde-pilavi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta perde pilavı |
| `img/yemek/french-toast.webp` | `french-toast` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta yumurtalı ekmek |
| `img/yemek/hellim-izgara.webp` | `hellim-izgara` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada ızgara hellim |
| `img/yemek/kasar-peyniri.webp` | `kasar-peyniri` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada kaşar peyniri |
| `img/yemek/tahinli-corek.webp` | `tahinli-corek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada tahinli çörek |
| `img/yemek/kori-soslu-tavuk.webp` | `kori-soslu-tavuk` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta köri soslu tavuk |
| `img/yemek/butter-chicken.webp` | `butter-chicken` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta tereyağlı hint tavuğu |
| `img/yemek/tavuklu-noodle.webp` | `tavuklu-noodle` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta tavuklu noodle |
| `img/yemek/kizarmis-pilav.webp` | `kizarmis-pilav` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta çin usulü kızarmış pilav |
| `img/yemek/sushi-maki.webp` | `sushi-maki` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta suşi maki |
| `img/yemek/krep.webp` | `krep` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta sade krep |
| `img/yemek/quesadilla-tavuklu.webp` | `quesadilla-tavuklu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta tavuklu quesadilla |
| `img/yemek/risotto-mantarli.webp` | `risotto-mantarli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta mantarlı risotto |
| `img/yemek/gnocchi-domates-soslu.webp` | `gnocchi-domates-soslu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta domates soslu gnocchi |
| `img/yemek/paella.webp` | `paella` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta deniz ürünlü paella |
| `img/yemek/adana-porsiyon.webp` | `adana-porsiyon` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta adana kebap tabağı |
| `img/yemek/adana-porsiyon-pilavli.webp` | `adana-porsiyon-pilavli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta pilavlı adana kebap |
| `img/yemek/tavuk-sis-porsiyon.webp` | `tavuk-sis-porsiyon` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta tavuk şiş tabağı |
| `img/yemek/tavuk-sis-porsiyon-pilavli.webp` | `tavuk-sis-porsiyon-pilavli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta pilavlı tavuk şiş |
| `img/yemek/kuzu-sis-porsiyon.webp` | `kuzu-sis-porsiyon` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta kuzu şiş tabağı |
| `img/yemek/kuzu-sis-porsiyon-pilavli.webp` | `kuzu-sis-porsiyon-pilavli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta pilavlı kuzu şiş |
| `img/yemek/ciger-porsiyon.webp` | `ciger-porsiyon` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta ciğer şiş tabağı |
| `img/yemek/kofte-porsiyon.webp` | `kofte-porsiyon` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta pilavlı ızgara köfte |
| `img/yemek/pilav-ustu-doner.webp` | `pilav-ustu-doner` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta pilav üstü döner |
| `img/yemek/pilav-ustu-tavuk-doner.webp` | `pilav-ustu-tavuk-doner` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta pilav üstü tavuk döner |
| `img/yemek/tavuk-iskender.webp` | `tavuk-iskender` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta tavuk iskender |
| `img/yemek/kagit-kebabi.webp` | `kagit-kebabi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta kâğıt kebabı |
| `img/yemek/kuskus-pilavi.webp` | `kuskus-pilavi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta tereyağlı kuskus pilavı |
| `img/yemek/arpa-sehriye-pilavi.webp` | `arpa-sehriye-pilavi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta arpa şehriye pilavı |
| `img/yemek/ravioli-peynirli.webp` | `ravioli-peynirli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta peynirli ravioli |
| `img/yemek/ton-balikli-makarna.webp` | `ton-balikli-makarna` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta ton balıklı makarna |
| `img/yemek/sebzeli-makarna.webp` | `sebzeli-makarna` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta sebzeli makarna |
| `img/yemek/mantarli-kremali-makarna.webp` | `mantarli-kremali-makarna` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta mantarlı kremalı makarna |
| `img/yemek/california-roll.webp` | `california-roll` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta california roll |
| `img/yemek/nigiri-somon.webp` | `nigiri-somon` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta somonlu nigiri |
| `img/yemek/humus-havuc-tabagi.webp` | `humus-havuc-tabagi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta humuslu havuç tabağı |
| `img/yemek/yunan-salatasi.webp` | `yunan-salatasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta yunan salatası |
| `img/yemek/hellimli-salata.webp` | `hellimli-salata` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta hellimli salata |
| `img/yemek/caprese-salata.webp` | `caprese-salata` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta caprese salata |
| `img/yemek/nicoise-salata.webp` | `nicoise-salata` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta niçoise salata |
| `img/yemek/cobb-salata.webp` | `cobb-salata` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta cobb salata |
| `img/yemek/waldorf-salata.webp` | `waldorf-salata` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta waldorf salata |
| `img/yemek/avokadolu-salata.webp` | `avokadolu-salata` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta avokadolu yeşil salata |
| `img/yemek/roka-parmesan-salatasi.webp` | `roka-parmesan-salatasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta parmesanlı roka salatası |
| `img/yemek/marul-salatasi.webp` | `marul-salatasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta marul salatası |
| `img/yemek/fattus.webp` | `fattus` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta fattuş |
| `img/yemek/sogus.webp` | `sogus` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede söğüş tabağı |
| `img/yemek/sezar-salata.webp` | `sezar-salata` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta sezar salata |
| `img/yemek/pad-thai.webp` | `pad-thai` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta tavuklu pad thai |
| `img/yemek/taco.webp` | `taco` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta kıymalı taco |
| `img/yemek/pirinc-pilavi.webp` | `pirinc-pilavi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta tereyağlı pirinç pilavı |
| `img/yemek/beyti-sarma.webp` | `beyti-sarma` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta yoğurtlu beyti sarma |
| `img/yemek/barbun-tava.webp` | `barbun-tava` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta barbun tava |
| `img/yemek/midye-tava.webp` | `midye-tava` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta midye tava |
| `img/yemek/manti.webp` | `manti` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta yoğurtlu mantı |
| `img/yemek/roka-salatasi.webp` | `roka-salatasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta roka salatası |
| `img/yemek/salam-fistikli.webp` | `salam-fistikli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada antep fıstıklı salam |
| `img/yemek/salam-tavuk.webp` | `salam-tavuk` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada tavuk salam |
| `img/yemek/salam-macar.webp` | `salam-macar` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada macar salamı |
| `img/yemek/pastirma.webp` | `pastirma` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada pastırma |
| `img/yemek/sosis.webp` | `sosis` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada sosis |
| `img/yemek/sosis-kokteyl.webp` | `sosis-kokteyl` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada kokteyl sosis |
| `img/yemek/jambon-dana.webp` | `jambon-dana` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada dana jambon |
| `img/yemek/dana-fume.webp` | `dana-fume` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada dana füme |
| `img/yemek/kavurma.webp` | `kavurma` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada kavurma |
| `img/yemek/kasar-eski.webp` | `kasar-eski` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada eski kaşar |
| `img/yemek/dil-peyniri.webp` | `dil-peyniri` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada dil peyniri |
| `img/yemek/orgu-peyniri.webp` | `orgu-peyniri` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada örgü peyniri |
| `img/yemek/cecil-peyniri.webp` | `cecil-peyniri` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada çeçil peyniri |
| `img/yemek/otlu-peynir.webp` | `otlu-peynir` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada otlu peynir |
| `img/yemek/keci-peyniri.webp` | `keci-peyniri` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada keçi peyniri |
| `img/yemek/gravyer.webp` | `gravyer` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada gravyer peyniri |
| `img/yemek/cheddar.webp` | `cheddar` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada cheddar peyniri |
| `img/yemek/cerkez-peyniri.webp` | `cerkez-peyniri` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada isli çerkez peyniri |
| `img/yemek/bazlama.webp` | `bazlama` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada bazlama |
| `img/yemek/tost-karisik.webp` | `tost-karisik` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada karışık tost |
| `img/yemek/salam.webp` | `salam` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada dana salam |
| `img/yemek/kruvasan.webp` | `kruvasan` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada sade kruvasan |
| `img/yemek/kruvasan-cikolatali.webp` | `kruvasan-cikolatali` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada çikolatalı kruvasan |
| `img/yemek/pogaca-patatesli.webp` | `pogaca-patatesli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada patatesli poğaça |
| `img/yemek/simit-tost.webp` | `simit-tost` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada kaşarlı simit tost |
| `img/yemek/avokadolu-ekmek.webp` | `avokadolu-ekmek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada avokadolu ekmek |
| `img/yemek/misir-ekmegi.webp` | `misir-ekmegi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada mısır ekmeği |
| `img/yemek/bagel-krem-peynirli.webp` | `bagel-krem-peynirli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada krem peynirli bagel |
| `img/yemek/recel-cilek.webp` | `recel-cilek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede çilek reçeli |
| `img/yemek/recel-visne.webp` | `recel-visne` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede vişne reçeli |
| `img/yemek/recel-kayisi.webp` | `recel-kayisi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede kayısı reçeli |
| `img/yemek/recel-incir.webp` | `recel-incir` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede incir reçeli |
| `img/yemek/recel-gul.webp` | `recel-gul` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede gül reçeli |
| `img/yemek/bal.webp` | `bal` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede bal |
| `img/yemek/pekmez.webp` | `pekmez` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede üzüm pekmezi |
| `img/yemek/tahin-pekmez.webp` | `tahin-pekmez` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede tahin pekmez |
| `img/yemek/kaymak.webp` | `kaymak` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede kaymak |
| `img/yemek/findik-kremasi.webp` | `findik-kremasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede kakaolu fındık kreması |
| `img/yemek/siyah-zeytin.webp` | `siyah-zeytin` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede siyah zeytin |
| `img/yemek/yesil-zeytin.webp` | `yesil-zeytin` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede yeşil zeytin |
| `img/yemek/lor-peyniri.webp` | `lor-peyniri` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede lor peyniri |
| `img/yemek/cokelek.webp` | `cokelek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede çökelek |
| `img/yemek/krem-peynir.webp` | `krem-peynir` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede krem peynir; aynı resim: `krem-peynir-light` |
| `img/yemek/tereyagi.webp` | `tereyagi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede tereyağı |
| `img/yemek/yulaf-lapasi.webp` | `yulaf-lapasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede sütlü yulaf lapası |
| `img/yemek/granola.webp` | `granola` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede granola |
| `img/yemek/misir-gevregi-sutlu.webp` | `misir-gevregi-sutlu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede sütlü mısır gevreği |
| `img/yemek/yogurt-bal-ceviz.webp` | `yogurt-bal-ceviz` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede ballı cevizli yoğurt |
| `img/yemek/zeytin-ezmesi.webp` | `zeytin-ezmesi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede siyah zeytin ezmesi |
| `img/yemek/fistik-ezmesi.webp` | `fistik-ezmesi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede fıstık ezmesi |
| `img/yemek/tahin.webp` | `tahin` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede tahin |
| `img/yemek/bal-petek.webp` | `bal-petek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede petek bal |
| `img/yemek/recel-portakal.webp` | `recel-portakal` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede portakal reçeli |
| `img/yemek/recel-bogurtlen.webp` | `recel-bogurtlen` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede böğürtlen reçeli |
| `img/yemek/recel-ayva.webp` | `recel-ayva` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede ayva reçeli |
| `img/yemek/zeytin-salatasi.webp` | `zeytin-salatasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Turkuaz kâsede kırma yeşil zeytin salatası |
| `img/yemek/sahanda-yumurta.webp` | `sahanda-yumurta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Bakır sahanda sahanda yumurta |
| `img/yemek/sucuklu-yumurta.webp` | `sucuklu-yumurta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Bakır sahanda sucuklu yumurta |
| `img/yemek/pastirmali-yumurta.webp` | `pastirmali-yumurta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Bakır sahanda pastırmalı yumurta |
| `img/yemek/kavurmali-yumurta.webp` | `kavurmali-yumurta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Bakır sahanda kavurmalı yumurta |
| `img/yemek/ispanakli-yumurta.webp` | `ispanakli-yumurta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Bakır sahanda ıspanaklı yumurta |
| `img/yemek/patatesli-yumurta.webp` | `patatesli-yumurta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Bakır sahanda patatesli yumurta |
| `img/yemek/menemen.webp` | `menemen` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Bakır sahanda menemen |
| `img/yemek/menemen-peynirli.webp` | `menemen-peynirli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Bakır sahanda peynirli menemen |
| `img/yemek/acma-zeytinli.webp` | `acma-zeytinli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada zeytinli açma; aynı resim: `starbucks-zeytinli-acma`, `caribou-zeytinli-acma` |
| `img/yemek/acma-kasarli.webp` | `acma-kasarli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada kaşarlı açma |
| `img/yemek/acma-peynirli.webp` | `acma-peynirli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada peynirli açma |
| `img/yemek/acma-cikolatali.webp` | `acma-cikolatali` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada çikolatalı açma; aynı resim: `simit-sarayi-cikolatali-acma` |
| `img/yemek/pogaca-dereotlu.webp` | `pogaca-dereotlu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada dereotlu peynirli poğaça |
| `img/yemek/pogaca-cikolatali.webp` | `pogaca-cikolatali` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada çikolatalı poğaça |
| `img/yemek/ay-coregi.webp` | `ay-coregi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada bademli ay çöreği; aynı resim: `simit-sarayi-ay-coregi` |
| `img/yemek/bosnak-boregi.webp` | `bosnak-boregi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada kıymalı Boşnak böreği |
| `img/yemek/gul-boregi.webp` | `gul-boregi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada gül böreği |
| `img/yemek/kir-pidesi-kiymali.webp` | `kir-pidesi-kiymali` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada kıymalı kır pidesi |
| `img/yemek/kir-pidesi-peynirli.webp` | `kir-pidesi-peynirli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada peynirli kır pidesi |
| `img/yemek/kir-pidesi-patatesli.webp` | `kir-pidesi-patatesli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada patatesli kır pidesi |
| `img/yemek/kut-boregi.webp` | `kut-boregi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada pudra şekerli küt böreği |
| `img/yemek/pide-kiymali.webp` | `pide-kiymali` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ahşap tahtada kıymalı pide |
| `img/yemek/begendili-tavuk-sote.webp` | `begendili-tavuk-sote` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta beğendili tavuk sote |
| `img/yemek/begendili-kofte.webp` | `begendili-kofte` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta beğendili köfte |
| `img/yemek/begendili-tavuk-sis.webp` | `begendili-tavuk-sis` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta beğendili tavuk şiş |
| `img/yemek/begendili-kuzu-tandir.webp` | `begendili-kuzu-tandir` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta beğendili kuzu tandır |
| `img/yemek/palamut-tava.webp` | `palamut-tava` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta palamut tava |
| `img/yemek/et-sote.webp` | `et-sote` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Gri tabakta arpacık soğanlı et sote; aynı resim: `dana-kusbasi`, `` |
| `img/yemek/fistikli-baklava.webp` | `fistikli-baklava` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta fıstıklı baklava; aynı resim: `baklava` |
| `img/yemek/kunefe.webp` | `kunefe` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta künefe |
| `img/yemek/san-sebastian.webp` | `san-sebastian` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta San Sebastian cheesecake |
| `img/yemek/vezir-parmagi.webp` | `vezir-parmagi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta vezir parmağı |
| `img/yemek/kunefe-kaymakli.webp` | `kunefe-kaymakli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta kaymaklı künefe |
| `img/yemek/dilber-dudagi.webp` | `dilber-dudagi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta dilber dudağı |
| `img/yemek/ayva-tatlisi.webp` | `ayva-tatlisi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta kaymaklı ayva tatlısı |
| `img/yemek/cevizli-baklava.webp` | `cevizli-baklava` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta cevizli baklava |
| `img/yemek/sobiyet.webp` | `sobiyet` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta şöbiyet |
| `img/yemek/fistikli-sarma.webp` | `fistikli-sarma` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta fıstıklı baklava sarması |
| `img/yemek/havuc-dilimi-baklava.webp` | `havuc-dilimi-baklava` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta havuç dilimi baklava |
| `img/yemek/midye-baklava.webp` | `midye-baklava` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta midye baklava |
| `img/yemek/kuru-baklava.webp` | `kuru-baklava` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta kuru baklava |
| `img/yemek/soguk-baklava.webp` | `soguk-baklava` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta fıstıklı soğuk baklava |
| `img/yemek/sutlu-nuriye.webp` | `sutlu-nuriye` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta sütlü nuriye |
| `img/yemek/bulbul-yuvasi.webp` | `bulbul-yuvasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta bülbül yuvası |
| `img/yemek/burma-kadayif.webp` | `burma-kadayif` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta fıstıklı burma kadayıf |
| `img/yemek/kadayif.webp` | `kadayif` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta cevizli tel kadayıf |
| `img/yemek/katmer.webp` | `katmer` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta fıstıklı katmer |
| `img/yemek/sekerpare.webp` | `sekerpare` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta şekerpare |
| `img/yemek/tulumba.webp` | `tulumba` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta tulumba tatlısı |
| `img/yemek/revani.webp` | `revani` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta revani |
| `img/yemek/kalburabasti.webp` | `kalburabasti` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta kalburabastı |
| `img/yemek/lokma.webp` | `lokma` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta lokma tatlısı |
| `img/yemek/halka-tatli.webp` | `halka-tatli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta halka tatlı |
| `img/yemek/kemalpasa.webp` | `kemalpasa` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta kaymaklı Kemalpaşa tatlısı |
| `img/yemek/sambali.webp` | `sambali` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta şambali; aynı resim: `sam-tatlisi` |
| `img/yemek/hanim-gobegi.webp` | `hanim-gobegi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta hanım göbeği |
| `img/yemek/laz-boregi.webp` | `laz-boregi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta Laz böreği |
| `img/yemek/kabak-tatlisi.webp` | `kabak-tatlisi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta cevizli kabak tatlısı |
| `img/yemek/incir-tatlisi.webp` | `incir-tatlisi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta cevizli incir tatlısı |
| `img/yemek/kaymakli-ekmek-kadayifi.webp` | `kaymakli-ekmek-kadayifi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta kaymaklı ekmek kadayıfı |
| `img/yemek/kadayif-dolmasi.webp` | `kadayif-dolmasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta kadayıf dolması |
| `img/yemek/cikolatali-baklava.webp` | `cikolatali-baklava` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta çikolatalı baklava |
| `img/yemek/kunefe-dondurmali.webp` | `kunefe-dondurmali` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta dondurmalı künefe |
| `img/yemek/dondurmali-baklava.webp` | `dondurmali-baklava` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta dondurmalı baklava |
| `img/yemek/dondurmali-irmik-helvasi.webp` | `dondurmali-irmik-helvasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta dondurmalı irmik helvası |
| `img/yemek/dondurmali-kadayif.webp` | `dondurmali-kadayif` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta dondurmalı sıcak kadayıf |
| `img/yemek/hosmerim.webp` | `hosmerim` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta höşmerim |
| `img/yemek/peynir-tatlisi.webp` | `peynir-tatlisi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta tahinli Hayrabolu peynir tatlısı |
| `img/yemek/cikolatali-pasta.webp` | `cikolatali-pasta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta çikolatalı pasta |
| `img/yemek/yas-pasta.webp` | `yas-pasta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta meyveli yaş pasta |
| `img/yemek/cilekli-pasta.webp` | `cilekli-pasta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta çilekli pasta |
| `img/yemek/frambuazli-pasta.webp` | `frambuazli-pasta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta frambuazlı pasta |
| `img/yemek/muzlu-pasta.webp` | `muzlu-pasta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta muzlu pasta |
| `img/yemek/karamelli-pasta.webp` | `karamelli-pasta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta karamelli pasta |
| `img/yemek/red-velvet.webp` | `red-velvet` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta Red velvet pasta |
| `img/yemek/kara-orman-pastasi.webp` | `kara-orman-pastasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta kara orman pastası |
| `img/yemek/fistikli-pasta.webp` | `fistikli-pasta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta fıstıklı pasta |
| `img/yemek/havuclu-kek.webp` | `havuclu-kek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta kremalı havuçlu kek; aynı resim: `havuclu-pasta` |
| `img/yemek/opera-pasta.webp` | `opera-pasta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta opera pasta |
| `img/yemek/mozaik-pasta.webp` | `mozaik-pasta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta mozaik pasta |
| `img/yemek/cheesecake.webp` | `cheesecake` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta cheesecake |
| `img/yemek/cheesecake-limonlu.webp` | `cheesecake-limonlu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta limonlu cheesecake |
| `img/yemek/cheesecake-cilekli.webp` | `cheesecake-cilekli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta çilekli cheesecake |
| `img/yemek/cheesecake-frambuazli.webp` | `cheesecake-frambuazli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta frambuazlı cheesecake |
| `img/yemek/cheesecake-yaban-mersinli.webp` | `cheesecake-yaban-mersinli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta yaban mersinli cheesecake |
| `img/yemek/cheesecake-visneli.webp` | `cheesecake-visneli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta vişneli cheesecake |
| `img/yemek/cheesecake-mango.webp` | `cheesecake-mango` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta mangolu cheesecake |
| `img/yemek/cheesecake-lotus.webp` | `cheesecake-lotus` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta Lotuslu cheesecake |
| `img/yemek/cheesecake-karamelli.webp` | `cheesecake-karamelli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta karamelli cheesecake |
| `img/yemek/cheesecake-cikolatali.webp` | `cheesecake-cikolatali` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta çikolatalı cheesecake |
| `img/yemek/cheesecake-oreo.webp` | `cheesecake-oreo` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta Oreo’lu cheesecake |
| `img/yemek/cheesecake-fistikli.webp` | `cheesecake-fistikli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta fıstıklı cheesecake |
| `img/yemek/kek.webp` | `kek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta sade kek; aynı resim: `kek-glutensiz`, `yogurtlu-kek` |
| `img/yemek/islak-kek.webp` | `islak-kek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta kakaolu ıslak kek |
| `img/yemek/mermer-kek.webp` | `mermer-kek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta mermer kek |
| `img/yemek/limonlu-kek.webp` | `limonlu-kek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta limonlu kek |
| `img/yemek/brownie.webp` | `brownie` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta brownie; aynı resim: `brownie-fit` |
| `img/yemek/muffin-cikolatali.webp` | `muffin-cikolatali` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta çikolatalı muffin |
| `img/yemek/muffin-yabanmersini.webp` | `muffin-yabanmersini` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta yaban mersinli muffin |
| `img/yemek/cookie.webp` | `cookie` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta damla çikolatalı cookie |
| `img/yemek/kurabiye-un.webp` | `kurabiye-un` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta un kurabiyesi |
| `img/yemek/kurabiye-tuzlu.webp` | `kurabiye-tuzlu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta tuzlu kurabiye |
| `img/yemek/acibadem-kurabiyesi.webp` | `acibadem-kurabiyesi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta acıbadem kurabiyesi |
| `img/yemek/donut-cikolatali.webp` | `donut-cikolatali` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta çikolatalı donut |
| `img/yemek/meyveli-tart.webp` | `meyveli-tart` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta meyveli tart; aynı resim: `tartolet` |
| `img/yemek/tart-cilekli.webp` | `tart-cilekli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta çilekli tart |
| `img/yemek/tart-cikolatali.webp` | `tart-cikolatali` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta çikolatalı tart |
| `img/yemek/tart-limon.webp` | `tart-limon` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta limonlu tart |
| `img/yemek/tart-fistikli.webp` | `tart-fistikli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta Antep fıstıklı tart |
| `img/yemek/tart-frambuazli.webp` | `tart-frambuazli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta frambuazlı tart |
| `img/yemek/ekler.webp` | `ekler` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta ekler |
| `img/yemek/ekler-fistikli.webp` | `ekler-fistikli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta fıstıklı ekler |
| `img/yemek/ekler-karamelli.webp` | `ekler-karamelli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta karamelli ekler |
| `img/yemek/milfoy.webp` | `milfoy` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta kremalı milföy |
| `img/yemek/elmali-turta.webp` | `elmali-turta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta elmalı turta |
| `img/yemek/makaron.webp` | `makaron` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta Fransız makaronu |
| `img/yemek/waffle-sade.webp` | `waffle-sade` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta sade waffle |
| `img/yemek/waffle.webp` | `waffle` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta çikolatalı meyveli waffle |
| `img/yemek/waffle-muzlu-cikolatali.webp` | `waffle-muzlu-cikolatali` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta muzlu çikolatalı waffle |
| `img/yemek/dondurmali-waffle.webp` | `dondurmali-waffle` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta dondurmalı waffle |
| `img/yemek/krep-cikolatali.webp` | `krep-cikolatali` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta çikolatalı krep |
| `img/yemek/krep-muzlu.webp` | `krep-muzlu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta muzlu çikolatalı krep |
| `img/yemek/pankek-akcaagac.webp` | `pankek-akcaagac` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta Akçaağaç şuruplu pankek |
| `img/yemek/pankek-meyveli.webp` | `pankek-meyveli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta ballı meyveli pankek |
| `img/yemek/pankek-cikolatali.webp` | `pankek-cikolatali` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta muzlu çikolatalı pankek |
| `img/yemek/sufle.webp` | `sufle` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta çikolatalı sufle |
| `img/yemek/dondurmali-brownie.webp` | `dondurmali-brownie` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta dondurmalı brownie |
| `img/yemek/trilece.webp` | `trilece` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta trileçe; aynı resim: `karamelli-trilece` |
| `img/yemek/kazandibi.webp` | `kazandibi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta kazandibi |
| `img/yemek/fistikli-kazandibi.webp` | `fistikli-kazandibi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta fıstıklı kazandibi |
| `img/yemek/tavuk-gogsu-tatlisi.webp` | `tavuk-gogsu-tatlisi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta tavuk göğsü tatlısı |
| `img/yemek/guellac.webp` | `guellac` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta güllaç |
| `img/yemek/krem-karamel.webp` | `krem-karamel` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta krem karamel |
| `img/yemek/panna-cotta.webp` | `panna-cotta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta panna cotta |
| `img/yemek/krem-brule.webp` | `krem-brule` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta krem brüle |
| `img/yemek/su-muhallebisi.webp` | `su-muhallebisi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta su muhallebisi |
| `img/yemek/irmik-tatlisi.webp` | `irmik-tatlisi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta sütlü irmik tatlısı |
| `img/yemek/cikolatali-trilece.webp` | `cikolatali-trilece` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta çikolatalı trileçe |
| `img/yemek/banana-split.webp` | `banana-split` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta banana split |
| `img/yemek/maras-dondurma.webp` | `maras-dondurma` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mavi gri tabakta Maraş dondurması |
| `img/yemek/lokum.webp` | `lokum` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta sade lokum |
| `img/yemek/lokum-fistikli.webp` | `lokum-fistikli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta fıstıklı lokum |
| `img/yemek/kaymakli-lokum.webp` | `kaymakli-lokum` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta kaymaklı lokum |
| `img/yemek/tahin-helvasi.webp` | `tahin-helvasi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta tahin helvası |
| `img/yemek/cezerye.webp` | `cezerye` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta cezerye |
| `img/yemek/cevizli-sucuk.webp` | `cevizli-sucuk` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta cevizli sucuk |
| `img/yemek/kestane-sekeri.webp` | `kestane-sekeri` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta kestane şekeri |
| `img/yemek/pismaniye.webp` | `pismaniye` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta pişmaniye |
| `img/yemek/badem-ezmesi.webp` | `badem-ezmesi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta badem ezmesi |
| `img/yemek/cikolata-sutlu.webp` | `cikolata-sutlu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta sütlü çikolata |
| `img/yemek/cikolata-bitter.webp` | `cikolata-bitter` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta bitter çikolata |
| `img/yemek/dondurmali-sufle.webp` | `dondurmali-sufle` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta dondurmalı sufle |
| `img/yemek/kurabiye-cevizli.webp` | `kurabiye-cevizli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta cevizli kurabiye |
| `img/yemek/kurabiye-yulafli.webp` | `kurabiye-yulafli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta yulaflı kurabiye; aynı resim: `cookie-yulafli-uzumlu` |
| `img/yemek/kurabiye-kakaolu.webp` | `kurabiye-kakaolu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta kakaolu kurabiye |
| `img/yemek/kurabiye-hindistan.webp` | `kurabiye-hindistan` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta hindistan cevizli kurabiye |
| `img/yemek/kurabiye-marmelatli.webp` | `kurabiye-marmelatli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta marmelatlı kurabiye |
| `img/yemek/tahinli-kurabiye.webp` | `tahinli-kurabiye` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta tahinli kurabiye |
| `img/yemek/zencefilli-kurabiye.webp` | `zencefilli-kurabiye` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta zencefilli kurabiye |
| `img/yemek/fistikli-kurabiye.webp` | `fistikli-kurabiye` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta fıstıklı kurabiye |
| `img/yemek/limonlu-kurabiye.webp` | `limonlu-kurabiye` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta limonlu kurabiye |
| `img/yemek/red-velvet-cookie.webp` | `red-velvet-cookie` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta Red velvet cookie |
| `img/yemek/cookie-beyaz-cikolatali.webp` | `cookie-beyaz-cikolatali` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta beyaz çikolatalı cookie |
| `img/yemek/cookie-lotus.webp` | `cookie-lotus` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi tabakta Lotuslu cookie |
| `img/yemek/muhallebi.webp` | `muhallebi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta muhallebi |
| `img/yemek/puding.webp` | `puding` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta çikolatalı puding |
| `img/yemek/keskul.webp` | `keskul` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta keşkül |
| `img/yemek/supangle.webp` | `supangle` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta supangle |
| `img/yemek/asure.webp` | `asure` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta aşure |
| `img/yemek/magnolia-muzlu.webp` | `magnolia-muzlu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta muzlu magnolia |
| `img/yemek/magnolia-lotus.webp` | `magnolia-lotus` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta Lotuslu magnolia |
| `img/yemek/tiramisu.webp` | `tiramisu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta tiramisu |
| `img/yemek/fistikli-muhallebi.webp` | `fistikli-muhallebi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta Antep fıstıklı muhallebi |
| `img/yemek/zerde.webp` | `zerde` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta zerde |
| `img/yemek/profiterol.webp` | `profiterol` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta profiterol |
| `img/yemek/kup-griye.webp` | `kup-griye` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta kup griye |
| `img/yemek/dondurma.webp` | `dondurma` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta kaymaklı dondurma; aynı resim: `dondurma-sade` |
| `img/yemek/dondurma-vanilyali.webp` | `dondurma-vanilyali` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta vanilyalı dondurma |
| `img/yemek/dondurma-cikolatali.webp` | `dondurma-cikolatali` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta çikolatalı dondurma |
| `img/yemek/dondurma-cilekli.webp` | `dondurma-cilekli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta çilekli dondurma |
| `img/yemek/dondurma-fistikli.webp` | `dondurma-fistikli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta Antep fıstıklı dondurma |
| `img/yemek/dondurma-karamelli.webp` | `dondurma-karamelli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta karamelli dondurma |
| `img/yemek/dondurma-findikli.webp` | `dondurma-findikli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta fındıklı dondurma |
| `img/yemek/dondurma-limonlu.webp` | `dondurma-limonlu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta limonlu sorbe |
| `img/yemek/dondurma-meyveli.webp` | `dondurma-meyveli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta meyveli sorbe |
| `img/yemek/sundae.webp` | `sundae` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta çikolata soslu sundae; aynı resim: `dondurma-kup` |
| `img/yemek/dondurma-kup-meyveli.webp` | `dondurma-kup-meyveli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta meyveli dondurma kupu |
| `img/yemek/cheesecake-cup.webp` | `cheesecake-cup` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta bardakta cheesecake |
| `img/yemek/turk-kahvesi-sade.webp` | `turk-kahvesi-sade` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı fincanda sade Türk kahvesi; aynı resim: `turk-kahvesi-sekerli`, `turk-kahvesi-sutlu`, `turk-kahvesi-cok-sekerli`, `dibek-kahvesi` |
| `img/yemek/filtre-kahve.webp` | `filtre-kahve` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı fincanda filtre kahve; aynı resim: `granul-kahve` |
| `img/yemek/espresso.webp` | `espresso` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı fincanda espresso |
| `img/yemek/americano.webp` | `americano` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı fincanda americano |
| `img/yemek/latte.webp` | `latte` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı fincanda latte; aynı resim: `latte-yagsiz`, `latte-yarim-yagli`, `latte-yulaf`, `latte-badem`, `latte-soya`, `latte-laktozsuz`, `latte-hindistan`, `granul-kahve-sutlu`, `hazir-kahve-3u1`, `hazir-kahve-2si1` |
| `img/yemek/cappuccino.webp` | `cappuccino` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı fincanda cappuccino; aynı resim: `cappuccino-yagsiz`, `cappuccino-yulaf` |
| `img/yemek/flat-white.webp` | `flat-white` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı fincanda flat white; aynı resim: `flat-white-yulaf` |
| `img/yemek/cortado.webp` | `cortado` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı küçük cam bardakta cortado |
| `img/yemek/espresso-macchiato.webp` | `espresso-macchiato` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı fincanda espresso macchiato |
| `img/yemek/karamel-macchiato.webp` | `karamel-macchiato` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı cam kupada karamel macchiato |
| `img/yemek/mocha-kremali.webp` | `mocha-kremali` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı cam kupada kremalı mocha |
| `img/yemek/sicak-cikolata.webp` | `sicak-cikolata` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı fincanda sıcak çikolata; aynı resim: `mocha` |
| `img/yemek/matcha-latte.webp` | `matcha-latte` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı fincanda matcha latte |
| `img/yemek/chai-latte.webp` | `chai-latte` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı fincanda chai tea latte |
| `img/yemek/beyaz-mocha.webp` | `beyaz-mocha` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı cam kupada beyaz çikolatalı mocha |
| `img/yemek/menengic-kahvesi.webp` | `menengic-kahvesi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı fincanda sütlü menengiç kahvesi |
| `img/yemek/cay-sekersiz.webp` | `cay-sekersiz` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı ince belli bardakta şekersiz çay; aynı resim: `cay-sekerli`, `cay-iki-sekerli`, `earl-grey`, `rooibos` |
| `img/yemek/cay-limonlu.webp` | `cay-limonlu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı ince belli bardakta limonlu çay |
| `img/yemek/cay-sutlu.webp` | `cay-sutlu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı cam kupada sütlü çay |
| `img/yemek/yesil-cay.webp` | `yesil-cay` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı cam kupada yeşil çay; aynı resim: `yesil-cay-balli`, `mate-cayi`, `beyaz-cay`, `melisa-cayi`, `rezene-cayi`, `kekik-cayi`, `yasemin-cayi`, `biberiye-cayi`, `ekinezya-cayi`, `lavanta-cayi` |
| `img/yemek/ihlamur.webp` | `ihlamur` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı cam kupada ıhlamur |
| `img/yemek/adacayi.webp` | `adacayi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı cam kupada adaçayı |
| `img/yemek/papatya-cayi.webp` | `papatya-cayi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı cam kupada papatya çayı |
| `img/yemek/nane-limon.webp` | `nane-limon` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı cam kupada nane limon çayı |
| `img/yemek/kusburnu-cayi.webp` | `kusburnu-cayi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı cam kupada kuşburnu çayı |
| `img/yemek/zencefil-cayi.webp` | `zencefil-cayi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı cam kupada zencefil çayı; aynı resim: `zencefil-limon-bal` |
| `img/yemek/hibiskus-cayi.webp` | `hibiskus-cayi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı cam kupada hibiskus çayı; aynı resim: `meyve-cayi` |
| `img/yemek/kis-cayi.webp` | `kis-cayi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Tabaklı cam kupada kış çayı; aynı resim: `tarcin-cayi` |
| `img/yemek/kola.webp` | `kola` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta kola; aynı resim: `kola-zero` |
| `img/yemek/gazoz.webp` | `gazoz` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta gazoz; aynı resim: `tonik`, `gazli-limon` |
| `img/yemek/gazli-portakal.webp` | `gazli-portakal` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta portakallı gazoz |
| `img/yemek/limonata.webp` | `limonata` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta limonata |
| `img/yemek/buzlu-cay.webp` | `buzlu-cay` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta soğuk çay; aynı resim: `soguk-cay-sekersiz`, `kombucha` |
| `img/yemek/ayran.webp` | `ayran` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta ayran; aynı resim: `ayran-light` |
| `img/yemek/salgam.webp` | `salgam` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta şalgam suyu |
| `img/yemek/portakal-suyu.webp` | `portakal-suyu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta taze portakal suyu |
| `img/yemek/nar-suyu.webp` | `nar-suyu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta taze nar suyu |
| `img/yemek/havuc-suyu.webp` | `havuc-suyu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta taze havuç suyu |
| `img/yemek/salep.webp` | `salep` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Kulplu cam bardakta salep |
| `img/yemek/boza.webp` | `boza` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta boza |
| `img/yemek/latte-buzlu.webp` | `latte-buzlu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta buzlu latte |
| `img/yemek/americano-buzlu.webp` | `americano-buzlu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta buzlu americano |
| `img/yemek/cold-brew.webp` | `cold-brew` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta cold brew |
| `img/yemek/frappe-karamel.webp` | `frappe-karamel` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta karamelli frappuccino |
| `img/yemek/frappe-mocha.webp` | `frappe-mocha` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta mocha frappuccino |
| `img/yemek/frappe-sade.webp` | `frappe-sade` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta kahveli frappuccino |
| `img/yemek/milkshake.webp` | `milkshake` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta çikolatalı milkshake |
| `img/yemek/bubble-tea.webp` | `bubble-tea` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta sütlü bubble tea |
| `img/yemek/affogato.webp` | `affogato` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta affogato |
| `img/yemek/muzlu-sut.webp` | `muzlu-sut` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta şekerli muzlu süt |
| `img/yemek/kefir-meyveli.webp` | `kefir-meyveli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta meyveli kefir |
| `img/yemek/kakaolu-sut.webp` | `kakaolu-sut` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta kakaolu süt |
| `img/yemek/smoothie-muz.webp` | `smoothie-muz` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta muzlu smoothie |
| `img/yemek/smoothie-yesil.webp` | `smoothie-yesil` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta yeşil smoothie |
| `img/yemek/smoothie-cilek-muz.webp` | `smoothie-cilek-muz` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta çilekli muzlu smoothie |
| `img/yemek/smoothie-yaban-mersini.webp` | `smoothie-yaban-mersini` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta yaban mersinli smoothie |
| `img/yemek/smoothie-mango.webp` | `smoothie-mango` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta mangolu smoothie |
| `img/yemek/smoothie-tropikal.webp` | `smoothie-tropikal` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta tropikal smoothie |
| `img/yemek/smoothie-orman-meyveli.webp` | `smoothie-orman-meyveli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta orman meyveli smoothie |
| `img/yemek/elma-suyu.webp` | `elma-suyu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta elma suyu |
| `img/yemek/vişne-nektari.webp` | `vişne-nektari` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta vişne nektarı |
| `img/yemek/meyveli-soda.webp` | `meyveli-soda` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta meyveli soda |
| `img/yemek/sut-tam-yagli.webp` | `sut-tam-yagli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta tam yağlı süt; aynı resim: `sut-yarim-yagli`, `sut-yagsiz`, `proteinli-sut` |
| `img/yemek/sporcu-icecegi.webp` | `sporcu-icecegi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta sporcu içeceği |
| `img/yemek/magnolia-cilekli.webp` | `magnolia-cilekli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ayaklı cam kupta çilekli magnolia |
| `img/yemek/kefir.webp` | `kefir` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Cam bardakta sade kefir |
| `img/yemek/durum-doner-tavuk.webp` | `durum-doner-tavuk` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında tavuk döner dürüm |
| `img/yemek/durum-tavuk-sis.webp` | `durum-tavuk-sis` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında tavuk şiş dürüm |
| `img/yemek/kuzu-sis-durum.webp` | `kuzu-sis-durum` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında kuzu şiş dürüm |
| `img/yemek/ciger-durum.webp` | `ciger-durum` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında ciğer dürüm |
| `img/yemek/kofte-durum.webp` | `kofte-durum` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında köfte dürüm |
| `img/yemek/falafel-durum.webp` | `falafel-durum` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında falafel dürüm |
| `img/yemek/tavuk-wrap.webp` | `tavuk-wrap` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında tavuk wrap |
| `img/yemek/burrito-tavuklu.webp` | `burrito-tavuklu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında tavuklu burrito |
| `img/yemek/yarim-ekmek-tavuk-doner.webp` | `yarim-ekmek-tavuk-doner` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında yarım ekmek tavuk döner |
| `img/yemek/adana-ekmek.webp` | `adana-ekmek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında yarım ekmek Adana; aynı resim: `urfa-ekmek` |
| `img/yemek/balik-ekmek.webp` | `balik-ekmek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında balık ekmek |
| `img/yemek/hamburger.webp` | `hamburger` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında hamburger |
| `img/yemek/club-sandvic.webp` | `club-sandvic` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında club sandviç |
| `img/yemek/lahmacun.webp` | `lahmacun` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında lahmacun |
| `img/yemek/pide-kasarli.webp` | `pide-kasarli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında kaşarlı pide |
| `img/yemek/etli-ekmek.webp` | `etli-ekmek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında Konya etli ekmek |
| `img/yemek/pizza-margarita.webp` | `pizza-margarita` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında margarita pizza |
| `img/yemek/pizza-karisik.webp` | `pizza-karisik` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında karışık pizza |
| `img/yemek/pizza-pepperoni.webp` | `pizza-pepperoni` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında pepperoni pizza |
| `img/yemek/pizza-sebzeli.webp` | `pizza-sebzeli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında sebzeli pizza |
| `img/yemek/kumpir.webp` | `kumpir` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında karışık kumpir |
| `img/yemek/midye-dolma.webp` | `midye-dolma` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında midye dolma |
| `img/yemek/durum-doner-et.webp` | `durum-doner-et` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Zeytin tahtasında et döner dürüm |
| `img/yemek/beyaz-ekmek.webp` | `beyaz-ekmek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada beyaz ekmek |
| `img/yemek/tam-bugday-ekmek.webp` | `tam-bugday-ekmek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada tam buğday ekmeği |
| `img/yemek/cavdar-ekmek.webp` | `cavdar-ekmek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada çavdar ekmeği |
| `img/yemek/kepekli-ekmek.webp` | `kepekli-ekmek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada kepekli ekmek |
| `img/yemek/yulaf-ekmek.webp` | `yulaf-ekmek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada yulaf ekmeği |
| `img/yemek/lavas.webp` | `lavas` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada lavaş |
| `img/yemek/pide-ekmegi.webp` | `pide-ekmegi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada Ramazan pidesi |
| `img/yemek/galeta.webp` | `galeta` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada galeta; aynı resim: `galeta-tam` |
| `img/yemek/grissini.webp` | `grissini` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada grissini |
| `img/yemek/paskalya-coregi.webp` | `paskalya-coregi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada paskalya çöreği |
| `img/yemek/gevrek-kurabiye.webp` | `gevrek-kurabiye` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada kandil simidi |
| `img/yemek/tam-tahilli-kraker.webp` | `tam-tahilli-kraker` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada tam tahıllı kraker |
| `img/yemek/fistik-ezmeli-ekmek.webp` | `fistik-ezmeli-ekmek` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada fıstık ezmeli muzlu ekmek |
| `img/yemek/kruvasan-peynirli.webp` | `kruvasan-peynirli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada peynirli kruvasan |
| `img/yemek/kruvasan-bademli.webp` | `kruvasan-bademli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada bademli kruvasan |
| `img/yemek/kruvasan-cilekli.webp` | `kruvasan-cilekli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada çilekli kremalı kruvasan |
| `img/yemek/kruvasan-fistikli.webp` | `kruvasan-fistikli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada fıstık kremalı kruvasan |
| `img/yemek/kruvasan-sandvic.webp` | `kruvasan-sandvic` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada hindi fümeli kruvasan sandviç |
| `img/yemek/cinnamon-roll.webp` | `cinnamon-roll` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada tarçınlı rulo |
| `img/yemek/scone.webp` | `scone` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada sade scone |
| `img/yemek/scone-uzumlu.webp` | `scone-uzumlu` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Ceviz tahtada üzümlü scone |
| `img/yemek/kuzu-kapama.webp` | `kuzu-kapama` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mat gri tabakta marullu kuzu kapama |
| `img/yemek/sac-kavurma.webp` | `sac-kavurma` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mat gri tabakta sac kavurma |
| `img/yemek/ciger-sis.webp` | `ciger-sis` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mat gri tabakta ciğer şiş |
| `img/yemek/halep-isi-kebap.webp` | `halep-isi-kebap` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mat gri tabakta Halep işi kebap |
| `img/yemek/urfa-porsiyon.webp` | `urfa-porsiyon` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mat gri tabakta Urfa kebap tabağı |
| `img/yemek/pirzola-porsiyon.webp` | `pirzola-porsiyon` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mat gri tabakta kuzu pirzola tabağı |
| `img/yemek/kanat-porsiyon.webp` | `kanat-porsiyon` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mat gri tabakta tavuk kanat tabağı |
| `img/yemek/fajita-tavuk.webp` | `fajita-tavuk` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mat gri tabakta tavuk fajita |
| `img/yemek/tavuk-tikka-masala.webp` | `tavuk-tikka-masala` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mat gri tabakta pilavlı tavuk tikka masala |
| `img/yemek/kung-pao-tavuk.webp` | `kung-pao-tavuk` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mat gri tabakta kung pao tavuk |
| `img/yemek/tavuk-nugget.webp` | `tavuk-nugget` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mat gri tabakta tavuk nugget |
| `img/yemek/domatesli-bulgur.webp` | `domatesli-bulgur` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Mat gri tabakta domatesli bulgur pilavı |
| `img/yemek/yulafli-kahvalti-kasesi.webp` | `yulafli-kahvalti-kasesi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi taş kâsede yulaflı kahvaltı kasesi |
| `img/yemek/overnight-oats.webp` | `overnight-oats` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi taş kâsede gece yulafı |
| `img/yemek/chia-puding.webp` | `chia-puding` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi taş kâsede chia puding |
| `img/yemek/granola-yogurt.webp` | `granola-yogurt` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi taş kâsede granolalı yoğurt kasesi |
| `img/yemek/smoothie-bowl.webp` | `smoothie-bowl` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi taş kâsede smoothie kasesi |
| `img/yemek/acai-bowl.webp` | `acai-bowl` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi taş kâsede Açaí kasesi |
| `img/yemek/tavuklu-kinoa-bowl.webp` | `tavuklu-kinoa-bowl` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi taş kâsede tavuklu kinoa bowl |
| `img/yemek/somonlu-poke-bowl.webp` | `somonlu-poke-bowl` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi taş kâsede somonlu poke bowl |
| `img/yemek/ton-balikli-poke-bowl.webp` | `ton-balikli-poke-bowl` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi taş kâsede ton balıklı poke bowl |
| `img/yemek/falafel-bowl.webp` | `falafel-bowl` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi taş kâsede falafel bowl |
| `img/yemek/burrito-bowl.webp` | `burrito-bowl` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi taş kâsede tavuklu burrito bowl |
| `img/yemek/vegan-bowl.webp` | `vegan-bowl` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Krem rengi taş kâsede vegan bowl |
| `img/yemek/tavuk-guvec.webp` | `tavuk-guvec` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Toprak güveçte tavuk güveç |
| `img/yemek/sebzeli-guvec.webp` | `sebzeli-guvec` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Toprak güveçte sebzeli güveç |
| `img/yemek/karides-guvec.webp` | `karides-guvec` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Toprak güveçte karides güveç |
| `img/yemek/comlek-kebabi.webp` | `comlek-kebabi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Toprak güveçte çömlek kebabı |
| `img/yemek/testi-kebabi.webp` | `testi-kebabi` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Toprak güveçte testi kebabı |
| `img/yemek/firin-tavuk-sebzeli.webp` | `firin-tavuk-sebzeli` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Toprak güveçte fırında sebzeli tavuk |
| `img/yemek/firin-sutlac.webp` | `firin-sutlac` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Toprak güveçte fırın sütlaç |
| `img/yemek/mac-and-cheese.webp` | `mac-and-cheese` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | Toprak güveçte peynirli makarna |
