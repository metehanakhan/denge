# Sağlık, Uyku, ölçü ekranları ve yol seçimi (24 Aralık 2026): ONAY BEKLİYOR
Görüntüler `cekim/saglik-ekrani` dalında (360 px, koyu ve açık, bir de 1,3 kat yazı). Çeken: `tools/saglik2-cekim.mjs`, `tools/saat-cekim.mjs`.

- **Sağlık panosu** (`js/saglikPano.js`): en üstte gece; altında yalnız verisi olan ölçüler; tansiyon, tahlil, form testi; saatin durumu.
- **Uyku** (`js/uykuEkran.js`): evreler gerçek saatleriyle, 7 ve 30 gece, yatış ve kalkış; kayıt yokken de açılır.
- **Ölçü ekranı** (`js/olcuEkran.js`): nabız, oksijen, mesafe, hareket ve ötekiler tek düzende.
- **Grafik dili** (`js/saglikGrafik.js`): her grafikte gün adı, ölçek sayısı ve seçili günün değeri yazar.
- **Yol seçimi** (`js/yolSecim.js`): ücretsizler önde, ücretli sonda ve etiketli; her yolun resimli adımları var.
- Tahlil düzeltilir ve silinir, hareketler listelenir; silinen kayıt geri alınır.

Gerçek telefonda denenecek: Huawei Health'te Health Connect satırı var mı, uyku ve nabız geliyor mu, S22'de taşma, iPhone'da dosya seçme.
