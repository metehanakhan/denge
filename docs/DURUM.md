# Durum tablosu (A günceller; ANA_PLAN §7)

Son güncelleme: 5 Aralık 2026, A. GEÇMİŞ TEMİZLENDİ (koordinatörce kabul; kalan: kullanıcının GitHub Destek talebi). **Denetim 8 açık:** Paket 1 (main, v1.14.2-on) ve Paket 2 (on/1.15.0) 1.15.0-on'dan önce. 1.15.0-on bu yüzden bekliyor (on/1.15.0 sürüm 1.15.0'a yükseltildi, Neler yeni birleşti).

| Madde | Sürüm | Durum | Dal | Kapılar | Not |
|---|---|---|---|---|---|
| İnceleme 3/1–2: ölçüm modu sığma ve etiketler | 1.14.1 | Birleşti | main (dfc0493, f0d3f52) | K2, K3 (engel yok), K7 | Açık tema dolgusu ve çift açılış inceleme sonrası düzeltildi |
| İnceleme 3/3: kilo kartı ilk hafta ve trend | 1.14.1 | Birleşti | main (e17774d) | K2, K3 (engel giderildi), K6 | Uzun aradan sonra "bu hafta" çipi çıkmaz |
| İnceleme 3/4: metin diyeti | 1.14.1 | Birleşti | main (07d3edd, 340c9f4) | K2, K3, K8 | Güvenlik dili geri |
| Gizlilik: yapay beden profili | 1.14.1 | Birleşti | main (0e2b24b, 7ff9754) | K2, K3 | Geçmiş yeniden yazılmadı (kullanıcı kararı) |
| Z6-F1 düzeltmeleri ve yeniden çekim | 1.14.1 | Birleşti | main (0e2b24b) | K3, K4, K6, K7 | Geri tuşu katman sırası düzeltildi |
| Denetim 7: pantolon beli yokken öneri yok (ENGEL), ek eki, Y-19 güven çipi, 360 px ızgara ve tablo | 1.14.1 | Birleşti, ONAY BEKLİYOR | main (b2f8334) | K2, K3, K4, K6, K7, K8 | Kalça tabloları ve sahte kutlama düzeltildi |
| Y5: şablonlar, hızlı kalori, halk ağzı | 1.15.0 | Birleşti (entegrasyon dalı) | `on/1.15.0` (0108c82) | K2, K3 (engel düzeltildi), K4, K7, K8 | Listede olmayan birleşik adlarda ad sözcüğü ayrı kalem + 'anlaşılamadı' |
| Neler yeni ve Sorun bildir (§2.8) | 1.15.0 | Birleşti (entegrasyon dalı) | `on/1.15.0` | K2, K3 (engel düzeltildi), K7, K8 | 1. kart "9 soru" |
| Denetim 8 Paket 1a: hikâye kartları (A1, A2, B) | 1.14.2 | Ajan çalışıyor | ajan worktree (taban main) | | `tools/hikaye-tasma.mjs` |
| Denetim 8 Paket 1b: A3–A8 | 1.14.2 | Sırada (ajan yeri boşalınca) | | | |
| Denetim 8 Paket 2: C ve D (Y4 koşulları) | 1.15.0 | Sırada | | | 1.15.0-on'dan önce |
| Z6-F7 kalan 6 kalıp + 4 düzeltme | 1.15.0 | Sırada (Regular pilotu onaylandı) | `is/c` | | |
| Z1: ses ve kısayollar | 1.15.0 | Birleşti (entegrasyon dalı) | `on/1.15.0` (a185605) | K2, K3 (engel düzeltildi), K4, K7, K8 | Yerli Java (`sesPaketi`) ilk kez CI'da derlenecek |
| F5: beden takvimi ekranı | 1.15.0 | Birleşti (entegrasyon dalı) | `on/1.15.0` (1e344d9) | K2 428/428, duman 27/27, K3 iki tur (engeller kapandı) | Tasarım onayı bekliyor; en geç geçen ölçü izlenir
| Y4: kurulum 10 ekran, ilk günlerin soruları, kademeli protein | 1.15.0 | Birleşti (entegrasyon dalı) | `on/1.15.0` (6b7e25d) | K2, K3 (engel düzeltildi), K4, K7, K8 | K1: protein vektörü koordinatörde; tasarım onayı bekliyor |
| İ-08 seyrek uyku | 1.14.1 | Bitti | main (5c18fe7) | K4 | Son 30 günün noktaları ve 7–9 saat bandı |
| Ö-08 nokta rengi satırı | 1.14.1 | Gerek yok | | | Zaten bir kez kapatılınca çıkmıyor |
| İ-05 selamlama, Y-04, Y-17, Y-20 | 1.14.1 | Bitti | main (4098336, 624a9eb) | K4, K8 | Denetim 6 dahil |
| Denetim 5 ve 6 maddeleri | 1.14.1 | Bitti | main (3e0c751, 624a9eb) | K7 | |
| K6 profiller ve çekim aracı | 1.14.1 | Bitti | main | | `tools/profiller.mjs`, `tools/i3-cekim.mjs` |
| K7 taşma denetimi | 1.14.1 | Bitti, dumana bağlı | main (f2317c3) | | İki hata düzeltildi: tuzlu rozeti, yağ oranı (?) |
| K8 kelime bütçesi dumana | 1.14.1 | Bitti | main (4feac26) | | |
| K9 ön sürüm akışı | 1.14.1 | Çalıştı: v1.14.1-on Pre-release | main (feb8f9b) | | Kullanıcı telefonda deniyor |
| Z6-F2 pantolon beli klibi | 1.15.0 | Birleşti (entegrasyon dalı) | `on/1.15.0` (bff48f2) | Gizlilik TEMİZ, birim 397/397 | 5. kartta W yalnız çipte |
| Y-05–Y-08 sağlık ve koç gösterimleri, K8 üç saat | 1.15.0 | Birleşti (entegrasyon dalı) | `on/1.15.0` (be7d760) | K2 440/440, duman 27/27, K3 (karşıtlık engeli düzeltildi) | Tasarım onayı bekliyor; tansiyon 1. evre ve acil görüntüleri eklendi |
| Z6-F7 kalıp render | 1.15.0 | Regular pilotu ONAY BEKLİYOR (ikinci RED sonrası) | `is/c` (85c6323) | K2 (izdüşüm testi) | Bıyık izleri ve kırışık zayıf (A'nın notu) |
| Denetim 8 Paket 1: A1, A2, B (hikâye kartları) + A4 kalori kartı | 1.14.2 | Bitti; son K3 düzeltildi; ÖN SÜRÜM ONAYI BEKLİYOR | main (927cde8, sürüm 1.14.2), `on/1.15.0` (b42a86f) | K2 353/353, duman 28/28, hikaye-tasma, K7, K8, gizlilik TEMİZ | `v1.14.2-on` koordinatör onayıyla |
| Denetim 8 Paket 1: A3–A8 | 1.14.2 | Bitti; ÖN SÜRÜM ONAYI BEKLİYOR | main, `on/1.15.0` | (yukarıyla aynı) | |
| Denetim 8 Paket 2a: D1–D8 (Y4 koşulları), C21–C29 (Ölçüm) | 1.15.0 | Birleşti (K3: D2 güvenlik engeli düzeltildi) | `on/1.15.0` (64ba77c) | K2 477/477, duman 28/28, K7, K8, hikaye-tasma | Mezura dalgası ve yağ oranı alt sayfası onay bekliyor; C21 yan bakışta 4 px binme açık |
| Denetim 8 Paket 2b: C1–C20 (Bugün, Öğünler) | 1.15.0 | K3 ENGELLİ (360 px 4 haneli taşma, simge kalıbı), ajan düzeltiyor | `d8/paket2b` | K2 477/477, duman 28/28 | |
| Denetim 8 Paket 2c: C30–C47 (İlerleme, Araçlar, alt sayfalar) | 1.15.0 | K3 ENGELLİ (öğrenme çubuğu gerçek koşulla çelişiyor; saat girişi tuzağı), ajan düzeltiyor | `d8/paket2c` | K2 475/475, duman 28/28 | C38 kırmızı istisnası koordinatör onayı ister |
| is/b | | Tamamı birleşmiş | | | |
| İyileştirme listesi | 1.14.1–1.18.0 | Onaylandı (değişikliklerle) | main | | ANA_PLAN sürüm bölümlerine işlendi |
