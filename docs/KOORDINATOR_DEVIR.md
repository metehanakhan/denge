# Koordinatör devir notu (4 Aralık 2026, 10:45)

Yeni koordinatör oturumu önce bunu, sonra `docs/ANA_PLAN.md`, `docs/DURUM.md` ve `docs/KOORDINATOR_NOTLARI.md`'nin en üstünü okur.

## Rol
- Kullanıcı Kiloa'yı (eski adı Denge) yapıyor. Kiloa, Türkçe kilo koçu uygulaması; PWA + Capacitor APK, repo `metehanakhan/denge`.
- Kod yazan: kullanıcının bilgisayarındaki Claude Code penceresi "A". A, alt ajanlarla çalışır.
- Koordinatör (Cowork) kod yazmaz. Görevi araştırma, tasarım, karar, bağımsız test ve yayın onayıdır.
- İletişim yalnız `docs/KOORDINATOR_NOTLARI.md` üzerinden: en üstteki "AÇIK" notlar önce yapılır.
- A durursa kullanıcıya A penceresine yapıştıracağı kısa komut verilir.

## Değişmez kurallar
- Her görünür arayüz koordinatör onayından geçer.
- Onay yalnız demo görüntüsüyle verilmez. Kontrol iki profille yapılır: yeni kullanıcı (`tools/profiller.mjs`: yeni, tarti-N, beden-yapay) ve demo. Genişlikler 360/390/412 px, iki tema.
- Kalite kapıları K1–K9 ANA_PLAN §0'da. K7 taşma, K8 kelime bütçesi, K9 ön sürüm (`-on`).
- Push, etiket ve APK yalnız koordinatör onayıyla. **Kalıcı sürüm (6 Aralık kullanıcı kararı):** koordinatör, IS_SIRASI.md "Kalıcı sürüm yetkisi" koşulları sağlanınca "KALICI GÖNDER" yazar; telefon "tamam"ı beklenmez. İş akışı artık `docs/IS_SIRASI.md` üzerinden.
- `yerel-gecmis` dalı asla gönderilmez. `--all` ve `--tags` kullanılmaz. Anahtar deposu commit'lenmez.
- Kullanıcının kişisel adı ve e-postası açık repoya girmez.
- Kullanıcının gerçek beden ölçüleri hiçbir dosyaya, teste, demoya, görüntüye ya da nota yazılmaz. Yerine yapay profil kullanılır (`BEDEN_YAPAY`, profiller.mjs).
- Kod Türkçe konuşur. Tasarım premium olmalı, şablon gibi görünmemeli, az yazılı olmalı.

## Koordinatörün denetim yöntemi (cihaz VM'den)
- Cihazdaki git'te kilit yaratan komut çalıştırma; okurken `GIT_OPTIONAL_LOCKS=0` kullan.
- Dal görüntüleri `git archive <commit> <yol> | tar -x -C "Claude outputs/..."` ile alınır (`Claude outputs/` gitignore'da) ve stage edilip incelenir.
- Uygulama: `index.html sw.js css js tools/profiller.mjs` tar ile buluta alınır, `python3 -m http.server` ile sunulur, Playwright ile şunlar denetlenir: ölçüm modu kayma, kilo kartı (tarti-1/3/6/7/30), selamlama (uzun ad), beden asistanı (yeni, yalnız bel, bel+kalça, beden-yapay; jean ve pantolon), kelime sayısı.

## Şu an açık işler (sırayla)
1. **Geçmiş temizliği.** Kullanıcı onayladı; notlarda "AÇIK — EN ÜST" olarak duruyor, A henüz başlamadı.
   - Eski ölçüler filter-repo ile silinecek.
   - main, v1.14.0 ve v1.14.1-on zorla gönderilecek.
   - A bitirince koordinatör origin'i bağımsız tarar (yalnız eşleşme sayısı yazılır).
   - Kullanıcıya GitHub Destek "Removing sensitive data" talebi hatırlatılır.
2. **1.14.1 ön sürümü yayında:** https://github.com/metehanakhan/denge/releases/tag/v1.14.1-on
   - Kullanıcı telefonda deniyor (TELEFON_TESTI.md, 8 madde).
   - Kullanıcının bulgusu (beklemede): bütün (?) anlatım görsellerinde kayma ve anlamsızlık var. Kalıcı 1.14.1'den önce koordinatör bunları tek tek inceleyip düzeltme notu yazacak.
3. **1.15.0, `on/1.15.0` dalında.**
   - Y4 (kurulum + kademeli protein) ve Y5 birleşti; tasarım onayı bekliyor.
   - F2 (pantolon beli klibi) onaylandı; 1.14.1'den sonra birleşecek.
   - F7 Regular pilotu küçük düzeltmeyle onaylandı; kalan 6 kalıp çekiliyor.
   - Not: jean sonuç kartında 4 ikincil satır var, tek satıra inecek. Öğünler sabah kelime bütçesi denetlenecek.
4. **Kullanıcı fikri (beklemede):** sohbet eden beden asistanı. Ayrıntı notlarda.
   - Hazır kartlarla başlar, cevapları beden motoru üretir.
   - Önce koordinatör tasarım ve teknik seçenek yazacak; 1.17.0 sonrası, kullanıcı onayıyla.

5. **Denetim 8 (5 Aralık, AÇIK):** `docs/DENETIM_8.md`. Üç paket.
   - Paket 1 (P0 + (?) görselleri) main'e, yeni ön sürümle.
   - Paket 2 (P1 + kurulum, Y4 koşulları) 1.15.0-on'dan önce.
   - Paket 3 cila.
   - Teftiş: E bölümündeki yöntem. Çekim betiği koordinatörün bulut çalışma alanındaydı; yeniden gerekirse `tools/tasarim-cekim.mjs` listesi + `profiller.mjs` ile kurulur.

## Koordinatör girdileri (ANA_PLAN §6)
- `docs/besin/LISTE_Z5.md` (150 besin, kaynaklı): 1.16.0 başına.
- Z4a `referans.py` + vektör.
- Kadın ve aksesuar beden tabloları: 1.17.0.
- Z4b bilim notu.
