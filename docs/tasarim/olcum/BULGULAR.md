# Ö penceresi: Ölçüm sekmesi bulguları

Dal `olcum/premium` (taban on/1.16.0 7521e78). Görüntüler `docs/tasarim/onay/olcum/turN/`, araç `tools/olcum-cekim.mjs`
(`<sahne>-<once|sonra>-<genişlik>-<gece|gun>-<profil>.png`). Profiller yapay (`tools/profiller.mjs`).

## Tur 1 (7 Aralık)

İnceleme 360 px, iki tema; yeni, demo, tarti-7, hamile, beden-yapay. Koordinatörün 10 bulgusunun hepsi doğrulandı.

| # | Bulgu (önce) | Ne yapıldı (sonra) |
|---|---|---|
| 1 | Bilgi mimarisi: tek sekmede 9 kart, sayfa 2.630–2.996 px (360 px, demo). | Üstte yapışkan **Ölçüler · Beden · Sağlık** bölüm çubuğu (İlerleme'nin segment ailesi, kendi sınıfı). Ölçüler: manken, Ölçülerim, vücut kartı, fotoğraflar (demo 360 px ≈ 1.300 px). Beden: Bedenim, giyim ölçüleri. Sağlık: sağlık kartı, kan tahlili, form testi, ev kuvvet programı. `?saglik=`, `?bolum=`, `?magaza=` bağlantıları doğru bölümü açar. |
| 2 | Üst üste iki segment ("Temel 4 / Tümü", "Bugün / İlk ölçüm"). | İkisi de kalktı. Manken 4 temel bölgeyi gösterir (öbürleri Ölçülerim'de). Karşılaştırma her zaman açık: etiket ilk ölçüden farkı yazar. |
| 3 | Gövdenin üstünde uçan yeşil fark çipleri; beyaz etiket ile yeşil çip iki stil. | Bölge çipleri kalktı; fark etiketin ad satırında ("Bel −5,5 / 118,5 cm"). Yalnız kilo farkı sol üstte tek çip. Kesikli "ilk hâl" dış çizgisi gürültü yaptığı için kaldırıldı. |
| 4 | Kilo kaydırıcısı ilerleme çubuğu gibi okunuyor. | Kaydırıcı yerine iki satırlı zaman seçici: **İlk tarih / kilo · Bugün / kilo · Hedef / kilo**. "Çevirmek için sürükle" ilk çevirmeden sonra bir daha çıkmaz. |
| 5 | "Ölçü günü başlat" 360×640'ta alt menünün altında. | Manken kartının başında tek satır: "Ölçü günü 12 gün sonra" + düğme (zamanı gelince birincil "Başlat", değilse "Ölç"). Alt satır: "İlk ölçünden beri 22,5 cm inceldin". İlk ekranda. |
| 6 | Vücut kompozisyonu: ince dev "%33,8", bel üç kez tekrar, "Yüksek risk" rozetleri. | Tek ana gösterge **bel / boy oranı** (dolgun rakam ailesi), yeşil–sarı–mercan ölçek ve hedef işareti, tek cümle "Hedef 0,5: belin 91 cm. 28 cm kaldı." Yağ oranı (hesaptaki tek sayı, (?) Navy/RFM), yağ ve yağsız kütle, bel/kalça "Ayrıntı"da. Risk rozeti yok. |
| 7 | Yeni kullanıcıda dört büyük "Ekle" kutusu. | Yalnız verisi olan kutular; boşlar tek satır "Nabız, tansiyon ve uyku ekle" → seçim sayfası (+ Health Connect bağla). Tek sayıda kutu kalırsa son kutu tam genişlik. |
| 8 | Metin yükü. | Ölçüler bölümü: demo 79, yeni 69 kelime (önce 201 ve 177); ilk ekran 33–45. Uyku sorusunun başlığı ve alt notu kalktı; kuvvet kartı tek satır; fotoğraf kartında "Yükleniyor…" yerine iskelet. |
| 9 | Bedenim: marka listesi + iki düğme her profilde. | Tek kart: 3 marka, başlıkta "Tümü" (asistan), altta tek "Mağazadayım". Göğüs yoksa "Göğsünü ölç" bağlantısı. |
| 10 | Kayıt modu (hamile). | Bel ve yağ hedefleri yine gizli (OLCUT_KAYIT satırı); sira0 testleri yeşil. |

**Kullanıcının tur içi istekleri (7 Aralık):**
- *"Ev kuvvet programı, o ikonlar kötü… açılır kartlar, bilgiler, anlatılar"* ve *"görüntüleri daha güzel, daha gerçekçi yap"*:
  - Hareket görselleri yeniden üretildi: Ölçüm'deki 3B mankenle aynı kil gövde ve ışık, MakeHuman CC0 iskeletiyle pozlanmış (`tools/manken/hareket_rig.py`, `hareket.py`, `hareket_paketle.py`; Blender 4.5). 8 hareket × 7 kare × erkek/kadın. Çalışan kas gövdede mercan. Sandalye, duvar, tezgâh, basamak, çanta sahnede.
  - *"Sandalye otur kalk animasyonu iç içe geçmiş"*: ilk sürümde iki poz üst üste soldurulduğu için geçişte iki beden aynı anda görünüyordu. Artık a'dan b'ye 7 ara kare çekilir (otur-kalk'ta kalkarken öne eğilme ara pozu var) ve uygulamada film şeridi olarak adım adım oynar (`img/hareket/<cins>-<id>.webp`, CSS `steps`): başta ve sonda ~1 sn bekler, ileri-geri; hiçbir karede iki beden yok. Animasyonları azalt açıkken başlangıç ve bitiş yan yana. Eski SVG siluet modülü (`js/hareketCizim.js`) kaldırıldı; hikâye kartları da aynı görselleri kullanır.
  - "Hareketler" sayfası: üstte haftanın özeti (gün · set · hareket · dakika), altında açılır kartlar (küçük görsel, ad, tekrar · kas; açılınca canlı görsel, "Nasıl yapılır?" 3 adım, ağrı alternatifi yumuşak kutuda). Aynı anda tek kart açık.
  - Simgeler: kuvvet kartı çöp adam yerine dambıl; kan tahlili hesap makinesi yerine damla; form testi ayak izi yerine yürüyen kişi.

**Sonraki tura kalan (Tur 2 adayları):**
- **Beden asistanı** (A'nın `beden/cila` dalında elden geçiyor; Ö o dal birleşince bakar) (360 px demo ≈ 3.000 px): marka kartlarından önce 6 blok (ölçü şeridi, "Bu ürüne bak", 6 ölçü kutusu, giysi ölçüleri, referans kıyafet, arama + 3 çip sırası). "Dar / Tam / Bol" geri bildirim çipleri 360 px'te iki satıra kırılıyor; "Orta güven (?)" ve "yaklaşık" her satırda tekrar. Öneri: üstte tek "bedenin" özeti (favori markalar), ölçüler ve tercihler açılır "Ayarlar"a, tablo ayrı sekmede.
- Sağlık alt sayfaları (tansiyon, nabız, uyku, tahlil, form) ve Ölçülerim açık hâli; 390/412 px ve tarti-7 tam çekimi.
- Antrenman oturum ekranı (set sayacı, dinlenme) yeni görsellerle gözden geçirilmeli.
- Ölçüm modu (olcumModu.js) ve ölçü günü sihirbazı ekranları bu turda incelenmedi.
