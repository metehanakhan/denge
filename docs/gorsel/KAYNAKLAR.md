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
| `img/yemek/kisir.webp` | Kısır (`kisir`) | https://www.pexels.com/photo/healthy-bulgur-salad-on-white-plate-37146143/ | Melike | Pexels License | 6240×4160 | Tabağın dalgalı kenarı daireyle kırpıldı |
| `img/yemek/mucver.webp` | Mücver (`mucver`) | https://www.pexels.com/photo/crispy-vegetable-fritters-with-creamy-dip-38163967/ | Gözde Z. | Pexels License | 3072×4096 | Tabağın kenarı mücverlerin altında; daire hasır altlığın bir kısmını da alıyor |
| `img/yemek/zeytinyagli-sarma.webp` | Zeytinyağlı yaprak sarma (`zeytinyagli-sarma`) | https://www.pexels.com/photo/delicious-turkish-stuffed-grape-leaves-with-lemon-slice-31928139/ | Hilal Bülbül | Pexels License | 4160×6240 | Tabak fotoğrafın sağ kenarına değiyor; daire kenar desenini biraz kırpıyor |
| `img/yemek/zeytinyagli-taze-fasulye.webp` | Zeytinyağlı taze fasulye (`zeytinyagli-taze-fasulye`) | https://www.pexels.com/photo/pasta-dish-with-asparagus-16497892/ | Kübra Doğu | Pexels License | 4160×6240 | Pexels'in otomatik başlığı "asparagus" diyor; fotoğraf yassı taze fasulye, zeytinyağlı (görsel doğrulama) |
| `img/yemek/tavuk-sote.webp` | Tavuk sote (`tavuk-sote`) | https://www.pexels.com/photo/a-black-and-white-plate-with-chicken-and-vegetables-27588097/ | Collab Media | Pexels License | 6720×4480 | Desenli tabak (beyaz tabaklı seçenek yoktu) |
| `img/yemek/mercimek-corbasi.webp` | Mercimek çorbası (`mercimek-corbasi`) | https://www.pexels.com/photo/delicious-red-lentil-soup-with-croutons-and-lemon-40135526/ | mehmetakifarts | Pexels License | 4785×3840 | Kruton kâsesi ve kaşık kadraj dışında kaldı |
| `img/yemek/domates-corbasi.webp` | Domates çorbası (`domates-corbasi`) | https://www.pexels.com/photo/orange-soup-in-green-ceramic-bowl-12338625/ | Özlem | Pexels License | 2592×4608 | Pexels açıklaması "creamy tomato soup" |
| `img/yemek/sutlac.webp` | Sütlaç (`sutlac`) | https://www.pexels.com/photo/delicious-baked-rice-pudding-dessert-top-view-39806860/ | Cafer Caner Şavli | Pexels License | 6000×4000 | Fırın sütlaç, toprak kâsede; tabak hafif eğik çekildiği için daire kenarın biraz içinden |
| `img/yemek/baklava.webp` | Baklava (`baklava`) | https://www.pexels.com/photo/pastry-dessert-with-syrup-on-white-ceramic-plate-8635161/ | Stefan Lakic | Pexels License | 6726×4489 | Cevizli baklava; `foods.js` kaydı "fıstıklı" (bkz. not) |
| `img/yemek/lahmacun.webp` | Lahmacun (`lahmacun`) | https://www.pexels.com/photo/traditional-turkish-lahmacun-with-lemon-garnish-37417603/ | Husien Bisky | Pexels License | 3840×2560 | Yuvarlak tahta tabak yerine |

Notlar:
- **Baklava:** Fotoğraftaki baklava cevizli, kayıt "Baklava (fıstıklı)". Aynı yemek, iç farklı. Koordinatör "eşleşmiyor" derse fıstıklı üstten tabak fotoğrafı aranır; bulunamazsa `EKSIK.md`'ye girer.
- **Çiğ köfte:** Aramada bulunan https://www.pexels.com/photo/traditional-turkish-cig-kofte-platter-with-garnish-38163965/ (Gözde Z., Pexels License) mercimek köftesine çok benziyor ama fotoğrafçı çiğ köfte diyor. Eşleşme kuralı yüzünden mercimek köftesine konmadı; G4'te `cig-kofte` için kullanılacak.

## Zeminler

`img/yemek/zemin-koyu.webp` (gece: sıcak koyu taş) ve `img/yemek/zemin-acik.webp` (gün: keten) fotoğraf değil; `tools/gorsel-hazirla.py` sabit tohumlu gürültüden üretir. Lisans gerekmez. Koordinatör onayı bekliyor.
