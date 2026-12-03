# Devam noktası (Code)

Bağlam temizlenirse: önce CLAUDE.md, sonra bu dosya, sonra docs/KOORDINATOR_NOTLARI.md "Koordinatör notları".

- **Kullanıcının isteği (1 Aralık akşam):** Prompt R'yi yap: `docs/tasarim/yeni/YENIDEN_TASARIM.md`'yi baştan sona uygula. Sıra: R0 güvenli alan, R1 tokenlar, R2 kurulum, R3 adım, R4 Bugün, R5 Öğünler, R6 Ölçüm ve 3B klipler, R7 İlerleme, R8 Daha, R9 kart pencere ve haftalık özet, R10 tablet ve iki tema. Her adımda önce/sonra görüntüsü (`docs/tasarim/yeni/ekran/`), testler, commit ("R1 tokenlar" …), bu dosya. Soru sorma, Türkçe raporla. Bitince 1.13.0 ve `docs/R_RAPORU.md` (telefon için 5 deneme maddesi), sonra dur.
- **Şu an:** R0, R1, R2 bitti (3f35e75 R2 kurulum: 16 ekran, cetvel seçici js/cetvel.js, taslak saklama, tools/kurulum-gec.mjs ve kurulum-cekim.mjs).
- **Sıradaki adım:** R3 adım: teşhis (saglikbag.js / hcVeri.js adımı hangi alana yazıyor, Bugün okuyor mu, açılışta ve öne gelince eşitleme), sahte 8.x eklentiyle test 'HC'den 6.842 adım gelince Bugün'de 6.842'; Bugün adım kutusu (halka, kaynak ve saat, hareket kcal); adım detayı alt sayfası (saatlik, 7/30 gün, ortalama, en iyi, uyarlanan hedef = son 7 gün ort. + 500, en çok 10.000); boş durum (saat yoksa 'Saatini bağla').
- **Yarım kalan:** yok
- **Duman testi notu:** 18 adımın 17'si yeşil. "Açılış süresi < 1,5 sn" bu akşam 2,1–3,6 sn ölçüldü. Neden: bilgisayarda başka uygulamalar (diğer Claude pencereleri, qemu sanal makinesi, Opera) işlemciyi %100 dolduruyordu; aynı kod öğlen 0,3–0,6 sn'ydi. Makine boşken yeniden ölç; hâlâ yavaşsa R1'de (Onest, Archivo'dan küçük) incele.
- **Gizlilik kuralı (depo herkese açık: github.com/metehanakhan/denge):**
  - Depoya kullanıcının gerçek adı girmez; örnek profil "Deniz".
  - `docs/tasarim/yeni/*.png` adı piksel olarak içerdiği için .gitignore'da, yalnız yerel referans.
  - Commit e-postası bu depoda GitHub gizli adresi (git config yerel).
  - İş e-postalı eski geçmiş yalnız yerelde, `yerel-gecmis` dalında (asla gönderme; `--all` / `--tags` kullanma, eski `v1.1.0` etiketi de gitmez).
- **Gönderim:** `git push origin main` (bu depoya yerel gh kimlik yardımcısı ayarlı). Etiket yalnız adıyla: `git push origin refs/tags/vX.Y.Z`. APK etiketle derlenir; imza anahtarı `anahtar/` + `C:\Users\…\Denge-anahtar-yedek` (asla commit yok).
- Araç: `node tools/tasarim-cekim.mjs once|sonra <ekran…> --cihaz telefon|tablet --tema koyu|acik --durum dolu --klasor <klasör>`. Kabuk heredoc'u ters bölü ve tırnak bozar: düzenleme betiklerini dosyaya yazıp çalıştır.
