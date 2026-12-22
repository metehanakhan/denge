# Ortak görseli olmayan paketli ürün türleri

Üretildi: `node tools/paketli-uret.mjs --eksik-yaz` (elle düzenleme). Kural (kullanıcı kararı, 22 Aralık 2026): market ve marka fotoğrafı yok; her tür ambalajsız, tek tip, türünü doğru gösteren lisanslı bir görsel alır. Aşağıdaki türlerde `img/yemek/` içinde uygun lisanslı (Pexels, Unsplash, CC0, kamu malı) fotoğraf yok; ürünler çizilmiş ambalaj kartında.

- 0 tür, 0 ürün. Türü adından anlaşılmayan 0 ürün daha ambalaj kartında (tür: belirsiz); onlara fotoğraf aranmaz.
- Fotoğraf ölçütü: tek konu, düz ve açık zemin, konu tam görünür (kesik değil), en az 1200 px, marka ve yazı yok, yanında garnitür yok.
- Ekleme: fotoğraf `img/yemek/` setine kaynağıyla girer (`docs/gorsel/KAYNAKLAR.md`); `tools/veri/urun-tur.json` içinde `gorseller` kaydı açılır ve türün `gorsel` alanı doldurulur; `python3 tools/urun-tur-gorsel.py <ad>`, sonra `tools/paketli-uret.mjs`.
- Fotoğraf yoksa: türün markasız 3B çekimi `tools/render/urun.py` (Blender paketi; yalnız derleme aracı), kaydı `gorseller` içinde `uretim` alanıyla.

| Tür | Ürün | Arama sözleri | Örnek ürünler |
|---|---|---|---|

