# Denetim 8 Paket 1: hikâye kartları (A1, A2, B) ölçüm ve görüntü dizini

Görüntüler: `once/` (eff6325, değişiklikten önce) ve `sonra/` (K3 düzeltmeleri dahil). Ad biçimi `<madde>-<genişlik>-<gece|gun>-<profil>.png`; yalnız kart penceresi kırpılır, "Animasyonları azalt" açık (son hâl). A ve B maddelerinin hepsi 360, 390 ve 412 px; gece ve gün; `yeni` ve `demo` profili.

## A1: kart konumu (görsel ve h2, pencereye göre)

Bir konunun bütün kartları arasındaki en büyük fark. Ölçen: `node tools/hikaye-tasma.mjs --a1` (bütün kayıtlı konular ve beden asistanının hikâyeleri, iki profil, iki tema, önbelleksiz). Görsel: svg, resim ya da video; ilk kart resim yüklenmeden önce ve sonra da ölçülür.

| Boyut | Önce: görsel | Önce: h2 | Sonra: görsel | Sonra: h2 |
|---|---|---|---|---|
| 360×640 | 53,6 px (gorev-tamam) | 143,4 px (kontrol) | 0 px | 0 px |
| 390×844 | 58,5 px (rehber-saat) | 116,9 px (rehber-saat) | 0 px | 0 px |
| 412×915 | 56,5 px (gorev-tamam) | 116,9 px (olcum-genel) | 0 px | 0 px |

Koordinatörün örnek konuları (yeni profil, gece, önce → sonra):

| Konu | 360×640 görsel / h2 | 390×844 görsel / h2 | 412×915 görsel / h2 |
|---|---|---|---|
| sozluk-adimhedef | 16,9 / 64,0 px → 0 / 0 px | 32,0 / 64,0 px → 0 / 0 px | 32,0 / 64,0 px → 0 / 0 px |
| sozluk-kuvvet | 28,1 / 64,0 px → 0 / 0 px | 32,0 / 64,0 px → 0 / 0 px | 32,0 / 64,0 px → 0 / 0 px |
| sozluk-belboy | 28,1 / 64,0 px → 0 / 0 px | 32,0 / 64,0 px → 0 / 0 px | 43,2 / 86,5 px → 0 / 0 px |
| kalori | 41,3 / 90,4 px → 0 / 0 px | 32,0 / 64,0 px → 0 / 0 px | 32,0 / 64,0 px → 0 / 0 px |

- Hareketli mod (animasyon açık), ilk kart 0,15 sn ve 1,2 sn'de: altı konu, üç boyut, görsel, başlık ve pencere konumu farkı 0 px.
- Resim kutusu sabit (yükseklik görsel alanı, en-boy 4:3): ölçü konularında manken resmi yüklenince kayma 0 px.
- Pencere yüksekliği konu başına: görsel alanı + 88 px pay + o konunun en uzun kartının metni. Kısa konularda boşluk kalmaz, konu içinde kayma 0 px.

## Görüntü dizini (B)

| Madde | Dosya öneki | Konu, kart |
|---|---|---|
| kas() | B01-kas, B01-kas-yagsiz | sozluk-protein 1; sozluk-vucutyagi 2 |
| Enerji dengesi 1, 2 | B02-enerji1, B03-enerji2 | sozluk-denge 1, 2 |
| yakit() üç anlam | B04-yakit-kalori, B04-yakit-harcama, B04-yakit-yagkutlesi, B04-yakit-bmr | sozluk-kcal 1; sozluk-harcama 1; yag-orani 3; kurulum-hesap 1 |
| Protein ve karbonhidrat kabarcık | B05-protein-kaynak, B05-karb-kaynak | sozluk-protein 2; sozluk-karbonhidrat 1 |
| Hepsi yenebilir | B06-karb-hepsi | sozluk-karbonhidrat 2 |
| Kaşık | B07-kasik | sozluk-yag 2 |
| Çay şekeri | B08-cay | sozluk-seker 1 |
| Olmayan grafiğe atıf | B09-seker-sinir | sozluk-seker 2 |
| BKİ skalası | B10-bki | sozluk-bki 2 |
| Adım hedefi | B11-adimhedef | sozluk-adimhedef 1 |
| İlerleme fotoğrafları 1, 2 | B12-foto1, B13-foto2 | sozluk-foto 1, 2 |
| Kalori yoğunluğu 1, 2 | B14-yogunluk1, B15-yogunluk2 | yogunluk 1, 2 |
| Yağ oranı iki yöntem | B16-yagorani | yag-orani 1 |
| Vücut yağı terimi | B17-vucutyagi | sozluk-vucutyagi 1 |
| Ev kuvvet programı | B18-kuvvet | sozluk-kuvvet 2 |
| Tıbbi uyarı | B19-tibbi | sozluk-tibbi 1 |

A2 dosyaları: `A2-liste` (sozluk-yolculuk 2), `A2-halka` (sozluk-harcama 2), `A2-kalkan` (sozluk-tibbi 1), `A2-projeksiyon` (sozluk-yolculuk 1), `A2-kabarcik` (misafir 1). A1: `A1-adimhedef-k1`, `A1-adimhedef-k2`.
