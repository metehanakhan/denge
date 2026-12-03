# 1.14.1 "Düzelt": ONAY BEKLİYOR (A, 4 Aralık 2026)

ANA_PLAN §1 kapsamı tamam. Koordinatörün son denetiminden sonra ön sürüm (`v1.14.1-on`, GitHub pre-release, APK) çıkar. Pages değişmez; kullanıcı telefonda "tamam" deyince kalıcı sürüm ve Pages.

## İçerik

| Madde | Ne değişti | Çapraz inceleme (K3) | Görüntüler |
|---|---|---|---|
| İnceleme 3/1–2 Ölçüm modu | Öğren ekranı `100dvh` sütun, sayfa kaymaz (kök neden: `.sayfa::after` yay dolgusu); etiketler medya kutusunda (ters yöne açılır, gerekirse iki satır); medya her bölgede aynı genişlik (360 px'te 320, 412 px'te 372); çift dokunuşta ikinci açılış yok; açık temada dolgu | Engel yok | `i3/olcum-*`, `i3/olcum-ogren-*` |
| İnceleme 3/3 Kilo kartı | <7 tartı ya da <10 gün: tartı noktaları, büyük sayı son tartı, "ilk tartıdan −0,9 kg", eksik koşul ilerlemesiyle ("(3/7)", "Trend 10. günden sonra belirginleşir (4/10)"); 6+ noktada yalnız ilk ve son değer. Sonrası: soluk tartı + trend, y yalnız veriden (≥ 1,5 kg), haftalık çip (yalnız iki uçta veri varsa; 60 gün aradan sonra "bu hafta" çıkmaz). Bugün, İlerleme, haftalık özet aynı kural (`kiloOzeti`) | Engel giderildi (uzun ara çipi) | `i3/bugun-kilo-*`, `i3/ilerleme-kilo-*`, `i3/haftalik-ozet-*` |
| İnceleme 3/4 Metin diyeti | Grafik altı paragraflar (?) içine; kart başına tek ikincil satır ≤ 60 karakter; ipucu bir kez (öğrenme haftası notu durum bilgisi, hafta boyunca); kapalı ayrıntı kartları; rozet rafı kısa | Engel yok; güvenlik dili geri ("aç kalma", tıbbi uyarıda ilaç, hastalık, gebelik) | `i3/{bugun,ogunler,ilerleme,vucut,daha}-sonra-*` (+ `-tam`) |
| İ-05 Selamlama | Tek satır, yalnız ilk ad; sığmazsa yazı en çok %20 küçülür, yine sığmazsa yalnız selam (üç nokta yok); dar ekranda "Per, 3 Ara"; adım halkası en az 28 px, sığmazsa sayının altına | (koordinatör denetimi 6) | `i3/bugun-sonra-*` |
| İ-08 Uyku | Seyrek kayıtta boş kutu dizisi yerine son 30 günün noktaları ve 7–9 saat bandı, "5 gece ort." | | `i3/uyku-sonra-demo-412-*` |
| İ-33 Hareket | Başlangıçtan önceki haftalar çizilmez | | `i3/ilerleme-*` |
| Y-04, Y-17, Y-20, Ö-08 | Gerçek harcaman tek satır + "Nasıl?"; su ayarı tek satır + (?); haftalık kontrol kartı kısa; Ö-08 zaten karşılanıyordu | | |
| K7 taşma | İki hata düzeltildi (360 px "tuzlu" rozeti, yağ oranı (?)); `#icerik` ışıltı taşması | | |
| Gizlilik | Gerçek beden ölçüleri plan, test, araç ve görüntülerden çıktı; yapay profil (göğüs 110, karın 123, kalça 124, p.beli 111, iç bacak 84, boy 184 cm); `tools/beden-gizlilik-denetimi.sh` | Engel yok | |
| Z6-F1 Giysi ölçülerim | Tek satır yönerge + "Nasıl ölçülür?" (iki kartlık anlatım), kalıp tercihi etiketi düğmelerin üstünde, kayan çiplerde kenar solması; Android geri tuşu en son açılan katmanı kapatır | Engel yok | `beden/f0-*`, `beden/f1-*` (yeni ve yapay profil, 360/412, iki tema) |
| Z6 F0 + F5 | Beden motoru ve kumaş çipi, beden takvimi motoru (ekranı 1.15.0) | B ve C incelemeleri | `beden/f0-*` |
| K9 | `-on` etiketi pre-release, APK `kiloa-X.Y.Z-on.apk`, en son sürüm sayılmaz | | |

## Kapılar

| Kapı | Sonuç |
|---|---|
| K2 birim | 325/325 |
| K2 duman | 27/27 (ilk çizim 478 ms, CPU 4× yavaş) |
| K5 | Duman: dokunma alanı, birincil düğme, azaltılmış hareket adımları geçti |
| K6 | Görüntüler `tools/profiller.mjs` ile: yeni kullanıcı (3 tartı, 4 gün, eksik ölçü) ve demo (45 gün); beden için yapay profil |
| K7 / K7a | `tools/tasma-denetimi.mjs` 35 yer × 360/390/412 × iki profil: taşma yok; `tools/olcum-tasma.mjs` 264 durum: sorun yok |
| K8 / K8a | `tools/kelime-butcesi.mjs`: Bugün 118, Öğünler 182, İlerleme 283, Ölçüm 210, Ayarlar 209 (demo, 390 px); ikincil satır ve ipucu sınırı tamam |
| Gizlilik | `bash tools/beden-gizlilik-denetimi.sh`: TEMİZ (çıkış 0); eski commit üzerinde sızıntıyı buluyor (çıkış 1) |

## Bilinen açıklar

- GitHub'daki eski commit'lerde ve v1.14.0 etiketinde eski beden ölçüleri duruyor (`docs/PLAN_BEDEN2.md`, `docs/tasarim/yeni/BEDEN2.md`); geçmiş yeniden yazılmadı, karar kullanıcıda.
- `docs/bilim/beden_takvim.py` ve `beden-takvim-vektor.json` girdileri yapay profile göre değişti (sonuçlar betikle yeniden üretildi); koordinatörün onayı gerekir.
- 360 px'te adım halkası sayının altına iniyor; Adım kartı Su kartından biraz uzun.
- Haftalık özette ilk haftada "Trend 7 tartıdan sonra" satırı yok (kutu dar; koç notunda var).
- Ölçüm modunda kaydırma konumunun geri gelmesi başsız tarayıcıda denendi, telefonda denenmedi.
- Z6-F2 (pantolon beli klibi) `z6/f2` dalında, ayrı onay bekliyor; 1.14.1'e girmez (1.15.0).
