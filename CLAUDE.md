# Kiloa (eski adı Denge) — proje kuralları

Kişisel sağlık/kalori/ölçü takip uygulaması. Vanilla JS (ES modülleri), bağımlılık yok, PWA, GitHub Pages'te yayınlanır, Android Chrome'a kurulur. Veriler cihazda; üye olup onay veren kullanıcının kayıtları ayrıca hesabında (Supabase, js/uyelik.js).

- Plan ve öncelikler: `docs/KOORDINASYON.md` (gerekçeler, araştırma) ve `docs/YOL_HARITASI.md` (sıralı promptlar, kabul kriterleri). Rakip analizi: `docs/ANALIZ.md`.
- Hedef kullanıcı hiç diyet yapmamış, kalori saymamış, ölçü almamış bir yeni başlangıçlı: uygulama takip aracı değil **koç** gibi davranır; her kavramı sade dille açıklar, her gün ne yapacağını söyler (bkz. KOORDINASYON §8).
- **Dil: Kullanıcıyla her zaman Türkçe konuş.** Sohbet yanıtları, raporlar, commit mesajları, docs/ altındaki her belge ve KOORDINATOR_NOTLARI raporları Türkçe; İngilizce yanıt verme (kullanıcı isteği, 1 Aralık).
- **Tasarım onayı (kullanıcı kuralı, 3 Aralık): Koordinatörün elinden geçmeyen hiçbir arayüz canlıya çıkmaz.** Yeni ekran, kart, uyarı, alt sayfa ya da görsel öğe eklerken: koordinatörün tasarım belgesi varsa birebir uygula; yoksa önce iki temada ekran görüntüsünü `docs/tasarim/onay/` altına koy, KOORDINATOR_NOTLARI'na "ONAY BEKLİYOR" notu yaz ve **yayınlama (push / etiket / APK yok)**. Mantık ve test işine devam edebilirsin; yalnızca yayın bekler.
- Arayüz metinleri ve kod tanımlayıcıları Türkçe.
- Hesaplamaların kaynakları `js/calc.js` sonunda; formül değiştirirsen kaynağı ekle ve `docs/KOORDINASYON.md` §4'teki referans değerleri koru.
- Güvenlik sınırları gevşetilmez: kalori tabanı E 1500 / K 1200, açık ≤ 1000 kcal ve ≤ TDEE %30. Tek istisna (kullanıcı kararı, 11 Aralık): Planım'daki onaylı "Yoğun mod" 12 hafta için açığı ≤ 1250 kcal ve ≤ TDEE %40'a açar; taban değişmez, koşullar (18–65 yaş, hamile/emziren değil, BKİ ≥ 30, son 30 günde yeme bozukluğu ya da kriz işareti yok) ve tek dokunuşla kapanma `js/plan.js` ile `calc.js` `yogunSinirlari`'nda.
- Web koduna npm bağımlılığı veya framework eklenmez. Üyelik ve hesap eşitlemesi (kullanıcı kararı, 24 Aralık 2026) düz fetch ile yazılıdır; hesapsız kullanım aynen çalışmalı, onay olmadan hiçbir kayıt sunucuya gitmez. İstisna: APK iş akışında Capacitor eklentileri (ör. local-notifications); web sürümünde yoksa sessizce devre dışı kalır.
- Büyük veri (fotoğraf vb.) IndexedDB'ye; localStorage yalnızca küçük JSON.
- Her anlamlı adımdan sonra commit.
