# Şef (A) devir notu — sohbet temizlenmeden önce (6 Aralık)

Bu dosya, sohbet temizlendikten sonra A'nın kaldığı yerden devam etmesi içindir. Kurallar: CLAUDE.md, `docs/IS_SIRASI.md` (Döngü), `docs/KOORDINATOR_NOTLARI.md`.

## Kullanıcının son görevi (6 Aralık, ~10:00)
"docs/IS_SIRASI.md'yi oku: Gönderim'deki v1.14.2-on GÖNDER maddesini uygula, sonra 4b ve 6b'yi ajanlara ver, Sıra 8'i on/1.15.0'a birleştir; döngüye devam et."

Sırası:
1. **v1.14.2-on gönder** (İş sırası "Gönderim" maddesi, koordinatör 08:50):
   - main ucu: js/ ve sw.js farkı 0854d25 ile aynı olmalı (sonraki main commit'leri yalnız docs/ ve tools/). Denetim: `git diff 0854d25 main -- js sw.js` boş olmalı. SURUM 1.14.2, package.json 1.14.2.
   - Göndermeden önce gizlilik ve ad taraması (aşağıda komutlar).
   - Etiket: `git tag -a v1.14.2-on -m "..." <main ucu>`; gönderim **yalnız** `git push origin refs/tags/v1.14.2-on`. `--all`, `--tags`, main push YOK; `yerel-gecmis` asla.
   - CI (android.yml) `-on` etiketini Pre-release yapar, APK `kiloa-1.14.2-on.apk`. Bitince: `gh run list`, `gh release view v1.14.2-on`, APK indir (onay gerekir, adı/boyutu söyle) ve imza SHA-256'sı: `python tools/apk-sertifika.py <klasör>` (önceki: f34f0320595120f8…). Notlara: Actions koşusu, imza aynı, Pre-release ve Latest değil.
2. **4b** (on/1.15.0): C28 program alt sayfası 360 px düğmeleri — ajana ver.
3. **6b** (on/1.16.0): Planım ekleri — ajana ver. Ayrıntı İş sırası'nda.
4. **Sıra 8'i birleştir:** `claude/anlatim-cilasi-e6d14b` (son d8104cd ve sonrası) → on/1.15.0 (`../uygulama-115`). Çakışma beklenir: `js/hikayeler.js`, `js/hikayeCizim.js` (Sıra 1 T1/T2, Sıra 0/0b KAYIT_DISI, Sıra 14 disarida-aksam yok — o on/1.16.0'da). Küp şeker kararı: anlatım dalı 2,8 g; `js/dersler.js` (on/1.16.0) 4 g/15 kcal, foods.js ~3 g → koordinatöre yazıldı, birleşmede tek değere bağlanmalı. Birleşme sonrası bütün kapılar.
5. Döngü: her işten sonra İş sırası'nda `[HAZIR …]`, notlara rapor, dosyayı yeniden oku.

## Çalışma klasörleri ve dallar
- `uygulama/` → main (1.14.2). `../uygulama-115` → on/1.15.0. `../uygulama-116` → on/1.16.0.
- on/1.15.0 ucu: e90c985 (Sıra 0, 0b, 2, 3, 4, 9 içinde). on/1.16.0 ucu: 77b8468 (Koç paketi 1–3, Z6-F4, Y6; Sıra 7 bağlantısı 0de9cf2). on/1.16.0 henüz on/1.15.0'ın e90c985'ini içermiyor (Sıra 0b ve 9 eksik) → birleştirilmeli.
- `is/c` → F7 kalıp renderları (ff3a574), HAZIR.

## Çalışan ajanlar (sohbet temizlenince raporları gelmeyebilir; dalları kontrol et)
| Sıra | Dal | Taban | Bitiş işareti |
|---|---|---|---|
| 10 (P2 cila) | `sira10/paket3-p2` | on/1.15.0 e90c985 | son commit `HAZIR: Sıra 10 …` |
| 13 (İlerleme sekmeleri) | `sira13/ilerleme-sekmeleri` | on/1.16.0 7eb7e6a | `HAZIR: Sıra 13 …` |
| 15 (bakımda erken uyarı) | `sira15/bakim-erken-uyari` | on/1.16.0 77b8468 | `HAZIR: Sıra 15 …` |
Kontrol: `git log -1 --format=%s <dal>`. HAZIR ise: dalı birleştir (on/1.15.0 ya da on/1.16.0 klasöründe `git merge --no-ff`), notlardaki ajan raporunu main'deki `docs/KOORDINATOR_NOTLARI.md`'ye taşı, İş sırası'nda maddeyi ve Ajan görevleri satırını `[HAZIR <commit>]` yap, birleşme sonrası kapıları koş.
- on/1.16.0 birleşme kapıları (Sıra 14 sonrası) arka planda koşuyordu; sonucu yoksa yeniden koş.

## Komutlar
- Commit: `git -c user.email=257363296+metehanakhan@users.noreply.github.com -c user.name=metehanakhan commit …`, mesaj Türkçe, sonunda `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Kapılar: `node --test tests/*.test.mjs`; `node tools/duman-testi.mjs`; `node tools/hikaye-tasma.mjs --a1` (hızlı: `--hizli`); `node tools/tasma-denetimi.mjs`; `node tools/kelime-butcesi.mjs`; `node tools/hamile-tarama.mjs`.
- Gizlilik: `git clone -q ../denge-yedek-gecmis-oncesi.bundle <geçici>` ve `ESKI_DEPO=<geçici> bash tools/beden-gizlilik-denetimi.sh . HEAD` → "TEMİZ"; sonra klonu sil, değer yazma. Ad taraması: `git grep -n -i "metehan" HEAD -- . ':!*.png' | grep -v metehanakhan` → 0 satır.
- Bilinen kırılganlık: makine yüklüyken `tests/sira4-tarayici.test.mjs` P0-3 ve duman açılış adımı düşebilir; tek başına yeniden koş.
- Notlar çakışması: iki tarafı da tutan küçük Python betiği (`python tools/notlar-cakisma.py docs/KOORDINATOR_NOTLARI.md`; mantık: `<<<<<<<`/`=======`/`>>>>>>>` bloklarında önce gelen dalın, sonra HEAD'in satırları).

## Koordinatör kararı bekleyenler (notlarda)
- Bugün'deki Planım satırı 1.–30. günde K8'i aşıyor (demo 46. günde olduğu için ölçülmüyor).
- Küp şeker değeri üç yerde farklı.
- Gizlilik betiğindeki "kcal" kuralı (46bab7c).
- 1.15.0'da Bugün yay göstergesi kayıt modunda harcamaya ölçekli (H6 benzeri).
