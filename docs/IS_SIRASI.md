# İş sırası (koordinatör yazar, A okur)

Bu dosyayı koordinatör yönetir. A buradan okur ve sırayla yapar. Ayrıntı her maddede adı geçen notta: `docs/KOORDINATOR_NOTLARI.md` ve `docs/DENETIM_8.md`.

## Döngü (A için, her iş bitince)
1. İşi bitir, kapıları koş (birim, duman, `hikaye-tasma`, taşma, K8, gizlilik), commit'le.
2. Bu dosyada maddenin başına `[HAZIR <commit>]` yaz. Notlara 5–10 satırlık rapor ekle; önce/sonra görüntülerinin yolu da raporda olsun.
3. Bu dosyayı yeniden oku. Koordinatör yeni madde eklemiş ya da sırayı değiştirmiş olabilir. İlk `[ ]` maddeye geç.
4. Kullanıcıdan doğrudan görev gelirse önce bu dosyanın "Kullanıcı görevleri" bölümüne kullanıcının sözleriyle yaz, sonra sıradaki işe devam et. Kullanıcı "şimdi yap" demediyse sıraya koordinatör karar verir.
5. Koordinatör `[KABUL]` ya da `[DÜZELT: …]` yazar. `[DÜZELT]` gelen madde sıranın en başına geçer.
6. **Gönderim yok:** push, etiket ve APK yalnız bu dosyada "GÖNDER" maddesi varsa yapılır. Kalıcı sürüm yalnız kullanıcının telefonda "tamam" demesiyle çıkar.
7. Sıra boşalırsa dur ve notlara "SIRA BOŞ" yaz. Kendi kendine iş icat etme.

## Değişmez kurallar
- Kullanıcının adı, e-postası ve gerçek beden ölçüleri hiçbir dosyaya, teste, görüntüye ya da commit'e girmez. Yalnız `tools/profiller.mjs`.
- `yerel-gecmis` dalı asla gönderilmez. `--all`, `--tags` ve `--mirror` kullanılmaz.
- Her görünür değişiklik için önce/sonra görüntüsü alınır: 360/390/412 px, iki tema, `yeni` ve `demo` profili.

## Sıra
1. [ ] **v1.14.2 düzeltmeleri (main):** T1, T2 ve "aksam" 2. kart. Not: "AÇIK — v1.14.2-on ONAYI BEKLETİLİYOR".
   - T1: rehber-saat 1. kartında alt yazıyı kaldır; numaralar yerine oklar.
   - T2: adım hedefi kartında hedef ≈ ortalamaysa tek çizgi ve "hedefin ≈ ortalaman".
   - "aksam" 2. kart: kabarcık yerine B kuralına uyan çizim.
   - Sonra main'i on/1.15.0'a birleştir.
2. [ ] **1.15.0 düzeltmeleri (on/1.15.0):** T3, T4 ve T5. Not: "AÇIK: DENETİM 8 PAKET 2 TEFTİŞİ".
   - T3: kuvvet hikâyesi gün sayısı programdan okunsun.
   - T4: 360 px'te profil kartının alt satırı.
   - T5: Öğünler'de öğrenme haftası hizası.
3. [ ] **Kullanıcı görevleri:** Aşağıdaki bölüme yazılanlar. Koordinatör sırasını belirleyene kadar 1 ve 2'den sonra yapılır.
4. [ ] **Denetim 8 Paket 3 (P2 cila):** `DENETIM_8.md`'de "(P2)" etiketli maddeler ve iki teftiş notundaki P2 listeleri. Hedef 1.15.1.
5. [ ] **F7:** Kalan altı kalıp ve kartlar (`is/c`).
6. [ ] **Ajan görevleri teftişi (koordinatör):** "Ajan görevleri" bölümündeki her işin kapsamı ve sonucu.

## Kullanıcı görevleri
(A buraya kullanıcının verdiği görevleri tarih, saat ve kullanıcının sözleriyle yazar. Bu akşam açılan `claude/anlatim-cilasi-e6d14b` çalışma kopyasının görevi de buraya yazılsın.)

Saatler Türkiye saati (sohbet kaydının zaman damgasından).
- [HAZIR] **5 Aralık 14:05** · "pencerelere görevlerini bildir geliştiryoruz" → çalışan ajanlara görevleri bildirildi; iş devam etti.
- [HAZIR] **5 Aralık 14:07** · "Evet, temizle" (geçmiş temizliği ve force push onayı) → yapıldı; koordinatör "GEÇMİŞ TEMİZLİĞİ KABUL" yazdı. Kullanıcıya kalan: GitHub Destek talebi (`../eski-commitler.txt`).
- [ ] **5 Aralık 23:14** · "ne durumdayız geliştirme var mı hintler gitti yerini daha profesyonel anlatılar aldı mı tüm anlatımlar aynı gözüküyor herbizi özel olmalı konuyla alakalı olmalı özen gösterelim görev ver bir pencereye işi sadece o olsun detayları mükemmeleştirmek olsun amacı"
  - Ayrı oturum açıldı: `anlatim-cilasi` (çalışma kopyası `.claude/worktrees/anlatim-cilasi-e6d14b`, dal `claude/anlatim-cilasi-e6d14b`, taban `on/1.15.0` d5ffdca).
  - Görevi: bütün (?) anlatımlarını kart kart incelemek (envanter `docs/tasarim/onay/anlatim/ENVANTER.md`); her konuya kendi, gerçek veriye dayanan çizimini yapmak (uydurma sayı yok); koç dilinde kısa metin; A1 0 px ve `hikaye-tasma` temiz; önce/sonra görüntüleri; notlara "ANLATIM CİLASI — ONAY BEKLİYOR". Push yok.
  - Durum (6 Aralık 00:40): çalışıyor, henüz commit yok.
- [ ] **5 Aralık 23:20** · "sende boş durma amacına hizmet ediyormu bak proje ne eksikse gider"
  - Yapılan: koordinatörün 1.14.2 koşulları (Sıra 1) başlatıldı; "amaca hizmet" denetimi için 30 günlük yeni kullanıcı yolculuğu ajanı açıldı (aşağıda, Ajan görevleri).
  - Denetim sonucu notlarda "Şef — 30 GÜNLÜK YOLCULUK DENETİMİ" başlığında: 5 P0 (biri güvenlik: hamilelikte kalori açığı), 12 P1, P2 listesi. **Sırasını koordinatör belirler**; A kendi kendine başlamaz.
- [HAZIR] **6 Aralık 00:23** · "ne durumdayız" → durum verildi.
- [HAZIR] **6 Aralık ~00:30** · "diğer pencere ne alemde sen ne bitirdin ne kaldı bana özet vermeni istiyorum" → özet verildi.
- [HAZIR] **6 Aralık 00:34** · "docs/IS_SIRASI.md dosyasını oku, bundan sonra işlerini oradan al ve \"Döngü\" kurallarına uy. … Sıra boşalırsa dur ve \"SIRA BOŞ\" yaz." → bu bölüm ve Ajan görevleri yazıldı; Sıra 1'den devam.

## Ajan görevleri
A'nın alt ajanlara verdiği her görev buraya yazılır. Bu akşam verilenler de dahil.
- Satır biçimi: `[ ] <ajan adı ya da worktree> · <dal> · <görev, A'nın ajana verdiği sözlerle kısaca> · <hangi sıra maddesine bağlı>`.
- Ajan bitirince maddenin başına `[HAZIR <commit>]` yazılır.
- Koordinatör bu bölümü en son teftiş eder ve `[KABUL]` ya da `[DÜZELT: …]` yazar.
- Sıra maddesine bağlı olmayan ajan görevi açılmaz. Gerekiyorsa önce "Kullanıcı görevleri" ya da "Sıra" bölümüne yazılır.

Bu akşam ve gün içinde (5 Aralık) açılanlar. Ajan adları sohbet içi kimliklerin kısaltması.
- [HAZIR 1e344d9] ajan abdd3 · `devam-f5` · "Z6-F5 beden takvimi: çapraz inceleme düzeltmeleri (tek kaynaklı kalan cm, ilk geçiş r.i−1, gizli takvim yazıları, sabit kilo, uzak tarih, testler)"; ikinci K3 sonrası takvimsiz tür yazısı, en geç geçen ölçü, eski tartı · ANA_PLAN 1.15.0 (Sıra öncesi; on/1.15.0'a birleşti)
- [HAZIR be7d760] ajan ab8ba · `devam-saglik` · "Y-05–Y-08 sağlık ve koç gösterimleri, K8 üç saat"; K3 sonrası Gün teması karşıtlığı, tansiyon görüntüleri, yuvarlama, ölçülü dil · ANA_PLAN 1.15.0 (on/1.15.0'a birleşti)
- [HAZIR 4947ed5] ajan a3447 · `devam-nelery` · "1.15.0 Neler yeni ve sorun bildirme, çapraz inceleme düzeltmeleri" · ANA_PLAN 1.15.0 §2.8 (on/1.15.0'a birleşti)
- [HAZIR 654d7ca] ajan ac777 · `worktree-agent-ac777d7d6dcafd686` · "Denetim 8 Paket 1: A1 kart kayması 0 px, A2 SVG taşmaları + `tools/hikaye-tasma.mjs`, B 18 anlamsız görsel, ek A4 kalori kartı"; K3 sonrası uydurma şeker haftası, 1. hafta "kaldı", modül zinciri, resim zıplaması · Denetim 8 Paket 1 (main'e birleşti)
- [HAZIR e5922d0] ajan a9d9f · `d8/paket1b` · "Denetim 8 Paket 1 A3–A8 (ham anahtar, öğrenme haftası tek kural, haftanın özeti, enerji dengesi ölçeği, kesik çipler, tire)"; K3 sonrası A5 sayımı grafikle aynı ölçüt · Denetim 8 Paket 1 (main'e birleşti)
- [HAZIR 64ba77c] ajan ab035 · `d8/paket2a` · "Denetim 8 Paket 2a: D1–D8 (Y4 koşulları), C21–C29 (Ölçüm)"; K3 sonrası D2 güvenlik (cinsiyet ve gün seçimsiz açılır), çift export · Denetim 8 Paket 2 (on/1.15.0'a birleşti)
- [HAZIR d5ffdca] ajan a62ec · `d8/paket2b` · "Denetim 8 Paket 2b: C1–C20 (Bugün, Öğünler)"; K3 sonrası 360 px dört haneli taşma, ortak simge kutusu · Denetim 8 Paket 2 (on/1.15.0'a birleşti)
- [HAZIR 9017e08] ajan a7c48 · `d8/paket2c` · "Denetim 8 Paket 2c: C30–C47 (İlerleme, Araçlar, alt sayfalar)"; K3 sonrası öğrenme çubuğu gerçek koşul, 24 saat girişi tuzağı · Denetim 8 Paket 2 (on/1.15.0'a birleşti)
- [HAZIR rapor] K3 inceleyiciler (kod değiştirmez, yalnız rapor): ad880 (F5 ikinci + sağlık ilk), a5c87 (Paket 1a), a307c (Paket 1b), ab40d (Paket 1 birleşik son; tek engel 55a5d55'te düzeltildi), a3606 (Paket 2a), a20e4 (Paket 2b), a3d60 (Paket 2c) · bağlı oldukları paket
- [ ] ajan a8475 · ayrıksız (`on/1.15.0` d5ffdca, detached) · "K3: Paket 2 birleşik son inceleme (D2 güvenlik, A4 1. hafta dili, kalıp tutarlılığı, öğrenme sayaçları, §E çekimi)" · Sıra 2 (çalışıyor)
- [ ] ajan a62b6 · `is/c` · "Z6-F7 kalan altı kalıp (Skinny, Slim, Slim Tapered, Athletic, Relaxed, Baggy) önden + kart, Regular 3/4; koordinatörün dört düzeltmesi (bıyık, paça dudağı, kırılma, kart ölçü çizgileri)" · Sıra 5 (çalışıyor; son commit f41abf9)
- [HAZIR rapor] ajan a3c93 · ayrıksız (`on/1.15.0` d5ffdca, detached) · "Amaca hizmet denetimi: yeni başlayanın ilk 30 günü, kadın ve erkek, gerçek tarayıcıda; eksik listesi" · Kullanıcı görevi 5 Aralık 23:20 (Sıra 3). Sonuç notlarda.


## Gönderim
(Koordinatör onay verince buraya "GÖNDER: …" yazar.)
