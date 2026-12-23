# Bilgi kartları (Aralık 2026)

Her kart iki katmandır: Blender'da çekilmiş bir sahne ve onun üstünde uygulamanın çizdiği canlı bilgi (sayı, etiket, çubuk).

- **Sahne:** `img/kart/<ad>.webp`, 800 × 728 (11:10), içinde yazı yok, iki temada aynı resim. İnsan görünen sahnenin kadın (`-k`) ve erkek (`-e`) çekimi var. Kaynağı `tools/kart/` (`sofra.py`, `beden.py`, `veri_sahne.py`; eşyalar `esya.py`, ışık ve kamera `ortak.py`).
- **Bilgi katmanı:** `js/hikayeCizim.js`, viewBox 352 × 320. Yazı hep koyu plakada ya da renkli şekilde durur, resmin üstüne çıplak yazılmaz. Renkler temadan bağımsızdır. Kısa ekranda resim yukarıdan kırpılır; önemli olan alt üçte ikide durur, baş ve etiket üst şeride girmez.
- **Anlatım:** `js/hikayeler.js`. Başlık en çok 7 kelime, metin en çok 140 karakter ve 2 cümle. Kişisel sayı hesaptan gelir; veri yoksa "örnek" yazar ve nötr renktedir. Hamilelik ve kayıt modunda kayıp dili yoktur.
- **Yeni sahne:** `@sahne('ad')` işlevini ekle, `isaret(...)` ile etiket konacak noktaları ver; `python3 tools/kart/sahneler.py ad --ornek 24`, sonra `python3 tools/kart/dizin.py` (js/kartSahne.js ve sw.js listesi). `--nokta` yalnız işaretleri yeniler. İnsanlı sahneler için `ROCKETBOX` klasörü gerekir (`tools/hareket/indir.sh`).
- **Denetim:** `node tools/hikaye-tasma.mjs` (taşma, çakışma, kontrast, üst şerit), `--buyuk` yazı %130; `tests/kart-sahne.test.mjs` (eksik, taslak ya da kullanılmayan resim).
