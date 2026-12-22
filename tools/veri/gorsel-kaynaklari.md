# Market ve marka ürün görselleri: çıkarıldı

Kullanıcı kararı, 22 Aralık 2026: market (Migros, 3.849 kayıt) ve elle seçilmiş market, marka sitesi görselleri (108 dosya, `img/urun/secim/`) lisanslı olmadığı için uygulamadan ve depodan silindi. Open Food Facts ürün fotoğrafları (CC BY-SA 3.0) da artık gösterilmediği için `img/urun/` altından kaldırıldı; kaynak bilgileri `tools/veri/urun-manifest.json` içinde duruyor.

Yerine: her paketli ürün, türünü doğru gösteren ortak ve ambalajsız bir görsel alır (`img/urun/tur/`). Kaynak ve lisans kaydı `tools/veri/urun-tur.json`, eksik türler `docs/gorsel/EKSIK_URUN.md`. Marka ve ürün adı yalnız yazıda geçer.

Market görselini geri getiren araçlar (`tools/urun-gorsel-market.py`, `tools/urun-gorsel-bul.py --uygula`, `tools/urun-secim.py`) çalışmaz; bu kararı yazıp durur. `tests/lisans.test.mjs` img/urun altında kaynağı ve izinli lisansı olmayan dosyayı kabul etmez.
