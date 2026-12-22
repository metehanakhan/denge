# Ortak görseli olmayan paketli ürün türleri

Üretildi: `node tools/paketli-uret.mjs --eksik-yaz` (elle düzenleme). Kural (kullanıcı kararı, 22 Aralık 2026): market ve marka fotoğrafı yok; her tür ambalajsız, tek tip, türünü doğru gösteren lisanslı bir görsel alır. Aşağıdaki türlerde `img/yemek/` içinde uygun lisanslı (Pexels, Unsplash, CC0, kamu malı) fotoğraf yok; ürünler çizilmiş ambalaj kartında.

- 4 tür, 6 ürün. Türü adından anlaşılmayan 78 ürün daha ambalaj kartında (tür: belirsiz); onlara fotoğraf aranmaz.
- Fotoğraf ölçütü: tek konu, düz ve açık zemin, konu tam görünür (kesik değil), en az 1200 px, marka ve yazı yok, yanında garnitür yok.
- Ekleme: fotoğraf `img/yemek/` setine kaynağıyla girer (`docs/gorsel/KAYNAKLAR.md`); `tools/veri/urun-tur.json` içinde `gorseller` kaydı açılır ve türün `gorsel` alanı doldurulur; `python3 tools/urun-tur-gorsel.py <ad>`, sonra `tools/paketli-uret.mjs`.
- Fotoğraf yoksa: türün markasız 3B çekimi `tools/render/urun.py` (Blender paketi; yalnız derleme aracı), kaydı `gorseller` içinde `uretim` alanıyla.

| Tür | Ürün | Arama sözleri | Örnek ürünler |
|---|---|---|---|
| Diğer kuru meyve (`kuru-meyve`) | 3 | dried cranberries, dried mango, freeze dried strawberry, banana chips | Al-samir Melon Små Frö, Gigi's Aç Bandır Ye Muzlu Fıstık, Pol’s Freeze Fresh Lime |
| Zeytin ezmesi (`zeytin-ezmesi`) | 1 | olive tapenade bowl | Sosero Ege Zeytin Salatası |
| Közlenmiş ve konserve sebze (`konserve-sebze`) | 1 | canned vegetables, artichoke hearts, roasted peppers | Fide Suda Kaykisiz |
| Diğer çorbalar (`corba-diger`) | 1 | tarhana soup, creamy chicken soup bowl | Zel Kolajenli Anadolu Çorbası |
