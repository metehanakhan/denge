# İzinler (24 Aralık 2026)
Kullanıcı: "uygulama da almamız gereken gerekli izinleri kullanıcıya hatırlat iste kullanıcı vermezse karşısına çıkarma tekrar tekrar düşmesin önüne".

Kural: izin işe yaradığı anda, nedeni bir cümleyle söylenerek ve bir kez istenir. "Şimdi değil", kapatma ve ret `s.izin[id].cevap = 'hayir'` olarak kayıtla birlikte durur; sürüm güncellemesi silmez. Kendiliğinden bir daha çıkmaz. Kişi Araçlar > İzinler'den açar; sistem sormuyorsa telefonun ayarı açılır. Yeni bir izin gerekirse `js/izin.js` IZINLER'e eklenir, başka yerden istenmez (tests/izin.test.mjs).

| İzin | Ne zaman istenir | Vermezse |
|---|---|---|
| Bildirim | İlk günlerdeki "Hatırlatma ister misin?", Hatırlatmalar'ı ilk kaydetme, Planım'da ilk hatırlatma ya da ilk tarif zamanlayıcısı; hangisi önceyse, yalnız biri | Ayarlar kaydedilir, sayaç ekranda çalışır; Hatırlatmalar'da "Bildirim kapalı, Aç" satırı |
| Kamera | Web'de barkod, her yerde ilerleme fotoğrafı: "Kamerayı aç"a dokununca (Android'de barkod izin istemez) | Fotoğraf çek / galeri / elle numara |
| Mikrofon | Mikrofona ilk dokunuş | Yazarak girilir |
| Adım (fiziksel aktivite), Health Connect | Yalnız "Telefonum saysın" ve "Saatini bağla" | Elle giriş; öneri kartı bir kez |
| Depolama (yalnız Android 8-10) | Yedekle'ye dokununca (eskiden her açılışta nedensiz çıkıyordu) | Kendiliğinden yedek atlanır |
| Kalıcı depolama | Chrome ve Safari sessiz karar verir; Firefox'ta yalnız İzinler'den (eskiden her açılışta pencere) | Yedek hatırlatması |
| Tam zamanlı alarm, pil kısıtı | İstenmez; İzinler'in altında "Hatırlatmalar geç geliyorsa" | Bildirim birkaç dakika kayar |

iPhone'da ana ekrana ekleme anlatımı da kendiliğinden yalnız bir kez çıkar (eskiden üç).
Ekranlar: js/izinEkran.js, css/izin.css. Görüntü: `node tools/izin-cekim.mjs <klasör>`. Tarayıcılar: .github/workflows/tarayicilar.yml.
