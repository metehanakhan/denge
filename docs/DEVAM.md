# Devam noktası (Code)

Bağlam temizlenirse: önce CLAUDE.md, sonra bu dosya, sonra docs/KOORDINATOR_NOTLARI.md "Koordinatör notları".

- **Kullanıcının isteği (1 Aralık akşam):** Prompt R'yi yap: `docs/tasarim/yeni/YENIDEN_TASARIM.md`'yi baştan sona uygula. Sıra: R0 güvenli alan, R1 tokenlar, R2 kurulum, R3 adım, R4 Bugün, R5 Öğünler, R6 Ölçüm ve 3B klipler, R7 İlerleme, R8 Daha, R9 kart pencere ve haftalık özet, R10 tablet ve iki tema. Her adımda önce/sonra görüntüsü (`docs/tasarim/yeni/ekran/`), testler, commit ("R1 tokenlar" …), bu dosya. Soru sorma, Türkçe raporla. Bitince 1.13.0 ve `docs/R_RAPORU.md` (telefon için 5 deneme maddesi), sonra dur.
- **Şu an:** R0–R9 bitti (32370c8 R6 Ölçüm ve 3B klipler, 4a67499 R7 İlerleme, 0868d76 R8 Daha, b26e28c R9 Kart pencere ve paylaşım görseli). Koordinatör notları: Ölçüm, tarih, Bugün başlığı KAPANDI.
- **Sıradaki adım:** R9b Simge seti (docs/tasarim/yeni/simgeler/SIMGELER.md, svg5/): js/simgeler.js yazıldı (12 referans + eksikler, sekme simgeleri); Daha satırları, kurulum kartları, Bugün kutuları, hızlı ekle, boş durumlar, kart pencere başlıkları, alt gezinme; tests/simge.test.mjs; simgeler-* görüntüleri. Sonra R10 tablet ve iki tema, son görünüm kontrolü (binme, sıkışma), 1.13.0, R_RAPORU.
- **Yarım kalan:** js/simgeler.js yazıldı ama henüz hiçbir yerde kullanılmıyor (commit'e girmedi)
- **Duman testi notu:** "Açılış süresi < 1,5 sn" bilgisayar %100 meşgulken kırmızı (diğer Claude pencereleri, qemu, Opera). Aynı yükte karşılaştırma (R4): R0 1,7–3,6 sn, R4 1,4–2,8 sn; tasarım gerilemesi yok. R10'da makine boşken yeniden ölç.
- **Gizlilik kuralı (depo herkese açık: github.com/metehanakhan/denge):**
  - Depoya kullanıcının gerçek adı girmez; örnek profil "Deniz".
  - `docs/tasarim/yeni/*.png` adı piksel olarak içerdiği için .gitignore'da, yalnız yerel referans.
  - Commit e-postası bu depoda GitHub gizli adresi (git config yerel).
  - İş e-postalı eski geçmiş yalnız yerelde, `yerel-gecmis` dalında (asla gönderme; `--all` / `--tags` kullanma, eski `v1.1.0` etiketi de gitmez).
- **Gönderim:** `git push origin main` (bu depoya yerel gh kimlik yardımcısı ayarlı). Etiket yalnız adıyla: `git push origin refs/tags/vX.Y.Z`. APK etiketle derlenir; imza anahtarı `anahtar/` + `C:\Users\…\Denge-anahtar-yedek` (asla commit yok).
- Araç: `node tools/tasarim-cekim.mjs once|sonra <ekran…> --cihaz telefon|tablet --tema koyu|acik --durum dolu --klasor <klasör>`. Kabuk heredoc'u ters bölü ve tırnak bozar: düzenleme betiklerini dosyaya yazıp çalıştır.

## Kullanıcı notu (3 Aralık, R5 sırasında)

- **Son kontrol adımı (R10'dan sonra, 1.13.0'dan önce):** "Öğünler" başlığının altındaki "3 Aralık 2026" alt başlığı başlığın ğ harfine değiyor (üst üste binme). Bu ve benzeri binme, sıkışma, taşma hatalarını her ekranda iki temada tek tek tara ve düzelt; önce/sonra görüntüsüyle raporla.
- **Kullanıcı notu 2 (3 Aralık, R6 sırasında):** Koordinatörün ölçüm taslağında görünüm hataları var ("geçen sefer" yazısı cetvele sıkışıyor, çizgiler düzensiz, üst köşe yazısı görselle çakışıyor). Ölçüm modu bitince kendi ekranlarını bu gözle tek tek incele; son kontrolde "üst üste binme" ile birlikte bütün görünüm sorunlarını (sıkışma, hizasızlık, kesilme, çakışma) her ekranda iki temada ara ve düzelt.
