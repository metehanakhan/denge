# 1.15.0 sağlık ve koç gösterimleri (Y-05–Y-08): ONAY BEKLİYOR

Görüntüler bu klasörde, adı `<yer>-<profil>-<genişlik>-<gece|gun>.png`. Üretici: `node tools/saglik-cekim.mjs [yer]`.
Profiller `tools/profiller.mjs` **yeni** (sağlık kaydı yok) ve **demo**; 360 ve 412 px; Gece ve Gün.
Yeni bileşen yok: kocKarti, aralikSeridi, gunNoktalari, Bölge grafikleri, hikâye kart penceresi, alt sayfa.

| Yer | Ne |
|---|---|
| `ozet` | Haftanın özeti: koç notu kısa kart (yeni: "İlk haftayı bitirdin", kalori çubuğu; demo: "Güzel bir hafta", gün noktaları) ve ara öğün kartı |
| `ozet-protein` | Demo, protein yarıya indirilmiş hafta: "Protein geride", çubukta "62 / 153 g", tek eylem "Kahvaltıya yumurta ekle" |
| `ilerleme-icgoru` | İlerleme'deki ara öğün koç kartı (aynı bileşen) |
| `nabiz`, `tansiyon`, `uyku`, `tahlil` | Üstte büyük değer + bant, altında grafik, "Nasıl ölçülür?" + "Ekle"; yeni profilde boş durum + "İlk ölçümünü ekle" |
| `tansiyon-ekle`, `tahlil-ekle` | "Ekle"nin açtığı alt sayfa; tahlilde değer girilen satırlarda aralık şeridi (112 mg/dL Prediyabet, 96 mg/dL Optimal, 38 mg/dL Düşük) |
| `form` | Form testi: simge, tek satır ad, "geçen 12 kez" çipi |
| `nasil-tansiyon-1..3`, `nasil-form-1..3` | "Nasıl ölçülür?" / "Nasıl?" kart pencereleri (3 kart) |

Kararlar:
- Uzun yönerge metinleri silinmedi, `js/hikayeler.js` `saglik-<tür>` kartlarına taşındı (test: `tests/saglik-gosterim.test.mjs`).
- Tahlil şeridinin yeşil bandı `saglik.js` TAHLIL hedefinden; ölçek uçları yalnız çizim için. Şeritte kırmızı yok (uyarı amber, yüksek mercan); imleç yazısı değer + birim + sınıf adı.
- Tansiyonda kırmızı yalnız 180/110 ve üstünde ("Çok yüksek" rozeti, Ölçüm'deki acil kartla aynı eşik); acil kart değişmedi.
- Geçmişte son 3 kayıt açık, kalanı "Daha eski (n)" altında (alt sayfa ≤ 150 kelime).
- Haftanın özetinde "Güzel bir hafta" kartının tek eylemi "Tamam" (sayfayı kapatır).
- Sağlık alt sayfalarında tahlil tablosu ve geçmiş rozetlerindeki yüksek değer kırmızı değil mercan (Gece #FF8E7A, Gün #B54A1F, AA karşıtlık); kırmızı yalnız acil rozette (≥ 180/110).
- Uykunun boş durum simgesi hilal (mevcut `oruc` simgesi); veri yokken düğmeler alt alta, önce birincil "İlk gecemi ekle".

Ölçümler (5 Aralık, son değişiklikten sonra):
- Alt sayfa kelimesi (390 px, en çok): özet 125 kelime, form 94 kelime, tansiyon 88 kelime, uyku 81 kelime, nabız 67 kelime, tahlil 42 kelime; Ekle alt sayfaları 5–28 kelime. Hepsi ≤ 150 kelime.
- K8, saat 08:00, 13:00 ve 20:00, 360 / 390 / 412 px: demo en çok Bugün 118, Öğünler 169, İlerleme 282, Ölçüm 212, Ayarlar 210 kelime; aşım yok.
- Koordinatörün sabah Öğünler'de ölçtüğü 210 kelime yeniden üretilemedi: demo, bugünün öğünleri boş, yalnız kahvaltı ve hepsi dolu durumlarında üç saatte de en çok 169 kelime (yeni profilde 175 kelime).
