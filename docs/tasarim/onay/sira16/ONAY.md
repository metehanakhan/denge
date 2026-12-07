# Sıra 16: tek koç kartı (K8 tarti-30) — ONAY BEKLİYOR

Görünür değişiklik yalnız Bugün'de. Yayın yok; koordinatör onayı bekleniyor.

- **Ne değişti:** Aynı gün birden çok "bir kez" koç kartı (haftalık kontrol, program bitişi, ilk ay, hafta başlangıcı, yedek, uyku) çıkarsa Bugün yalnız birini gösterir. Diğerleri sonraki günlere sırayla kalır (`js/koc.js` `kocSirasiSec`).
- **Kısa hâl:** Görünen kart simge, üst etiket ve başlık ›; hafta başlangıç kartının (Sıra 6b) kalıbı. Dokununca aynı yerde tam hâli açılır. × kısa hâlde de kapatır.
- **Sıra dışı:** Sağlık ve ilaç uyarıları sıraya girmez, her zaman tam görünür.
- **Kelime:** tarti-30 Bugün 210 → 119–120 (K8 kapısına eklendi). demo 110–111.

## Görüntüler (390 px, 2026-12-09 13:15, yapay profiller)

| Sahne | Önce | Sonra |
|---|---|---|
| Bugün, demo | `bugun-once-390-{gece,gun}-demo.png` | `bugun-sonra-390-{gece,gun}-demo.png` |
| Bugün, tarti-30 | `bugun-once-390-{gece,gun}-tarti-30.png` | `bugun-sonra-390-{gece,gun}-tarti-30.png` |
| Kısa karta dokunulmuş, tarti-30 | — | `koc-acik-sonra-390-{gece,gun}-tarti-30.png` |

Yeniden üretmek için: `node tools/sira16-cekim.mjs once --kok <on/1.16.0 arşivi>` ve `node tools/sira16-cekim.mjs sonra`.
