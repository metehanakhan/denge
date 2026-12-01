# Denge — proje kuralları

Kişisel sağlık/kalori/ölçü takip uygulaması. Vanilla JS (ES modülleri), bağımlılık yok, PWA, GitHub Pages'te yayınlanır, Android Chrome'a kurulur. Veriler yalnızca cihazda.

- Plan ve öncelikler: `docs/KOORDINASYON.md` (gerekçeler, araştırma) ve `docs/YOL_HARITASI.md` (sıralı promptlar, kabul kriterleri). Rakip analizi: `docs/ANALIZ.md`.
- Hedef kullanıcı hiç diyet yapmamış, kalori saymamış, ölçü almamış bir yeni başlangıçlı: uygulama takip aracı değil **koç** gibi davranır; her kavramı sade dille açıklar, her gün ne yapacağını söyler (bkz. KOORDINASYON §8).
- **Dil: Kullanıcıyla her zaman Türkçe konuş.** Sohbet yanıtları, raporlar, commit mesajları, docs/ altındaki her belge ve KOORDINATOR_NOTLARI raporları Türkçe; İngilizce yanıt verme (kullanıcı isteği, 1 Aralık).
- Arayüz metinleri ve kod tanımlayıcıları Türkçe.
- Hesaplamaların kaynakları `js/calc.js` sonunda; formül değiştirirsen kaynağı ekle ve `docs/KOORDINASYON.md` §4'teki referans değerleri koru.
- Güvenlik sınırları gevşetilmez: kalori tabanı E 1500 / K 1200, açık ≤ 1000 kcal ve ≤ TDEE %30.
- Web koduna npm bağımlılığı, framework, hesap veya bulut senkronu eklenmez. İstisna: APK iş akışında Capacitor eklentileri (ör. local-notifications); web sürümünde yoksa sessizce devre dışı kalır.
- Büyük veri (fotoğraf vb.) IndexedDB'ye; localStorage yalnızca küçük JSON.
- Her anlamlı adımdan sonra commit.
