# Paralel çalışma: 3 Code sekmesi (kullanıcı kararı, 3 Aralık)

Amaç hız. Her sekme **kendi klasöründe** (git worktree) ve kendi dalında çalışır; aynı klasörde iki Code oturumu çalışmaz. Birleştirme ve kalite kontrolü yalnız **A**'nın işidir. Koordinatör (Claude) görüntüleri ve kodu denetler, açıkları `docs/KOORDINATOR_NOTLARI.md`'ye yazar.

## Kurulum (A bir kez çalıştırır, ana klasörde)

```
git worktree add ..\uygulama-b -b is/b
git worktree add ..\uygulama-c -b is/c
```

B sekmesi `..\uygulama-b`, C sekmesi `..\uygulama-c` klasöründe açılır (ana klasörün yanında). Her biri işe başlarken `git merge main` ile güncel olur.

## Roller

| Sekme | Klasör / dal | İş | Dokunduğu dosyalar |
|---|---|---|---|
| **A, entegratör ve kalite** | `uygulama` / `main` | GRAFIK 2/2'yi bitirir (haftalık özet, rapor, Gün görüntüleri). B'nin dalını birleştirir, `node --test tests/*.mjs` ve duman testini çalıştırır, onay görüntülerini alır, "ONAY BEKLİYOR" yazar. Koordinatör onaylayınca 1.14.0'ı yayınlar. **Yayını yalnız A yapar.** | rapor.js, program.js (haftalık özet), çekim araçları, sürüm dosyaları |
| **B, düzeltmeler** | `uygulama-b` / `is/b` | KOORDINATOR_NOTLARI'ndaki "KOORDİNATÖR İNCELEMESİ 1" maddeleri. Her madde ayrı commit. Bitince A'ya "is/b hazır" der (kullanıcı iletir). | charts.js, views/ilerleme.js, saglikEkran.js, adimEkran.js, views/kurulum.js, calc.js |
| **C, plan ve keşif** | `uygulama-c` / `is/c` | `docs/PLAN_Z.md`: Z1–Z5 ve Y4–Y8 (sıra, teknik yol, eklenti adı ve sürümü, Capacitor 8 uyumu, yerli kod, izinler, dosyalar, testler, emek, risk). Eklentiler için yalnız **deneme dalı** (`deneme/ses`, `deneme/kisayol`, `deneme/etiket`, `deneme/widget`): kurulup derlendiğini gösterir, arayüz yazmaz, main'e girmez. | docs/, deneme dalları |

## Kurallar

- Bir dosyayı iki sekme aynı anda değiştirmez. Çakışma çıkarsa A çözer, B ve C beklemez.
- B ve C push, etiket, APK yapmaz. Push yalnız A'dan, koordinatör onayıyla.
- Her sekme işe başlamadan ve commit'ten önce `docs/KOORDINATOR_NOTLARI.md`'yi diskten okur (ana klasördeki dosya geçerlidir; B ve C notları **ana klasörden** okur: `..\uygulama\docs\KOORDINATOR_NOTLARI.md`).
- Notlara yalnız A ve koordinatör yazar; B ve C durumlarını kendi commit mesajlarında bildirir.
- Arayüz değiştiren her iş koordinatörün tasarım onayından geçer (CLAUDE.md "Tasarım onayı").

## Haber verme (kullanıcı, 3 Aralık 18:50)

- **B ve C bitince** kendi dallarına son commit olarak boş bir işaret atar: `git commit --allow-empty -m "HAZIR: is/b"` (C için `HAZIR: is/c`). Sohbette de yazar ama A'nın baktığı yer bu commit'tir.
- **A bekler ve denetler:** 5 dakikada bir `git log -1 --format=%s is/b` ve `is/c` bakar (en çok 3 saat). `HAZIR:` görünce:
  - **is/b:** `git merge --no-ff is/b`, çakışmayı çözer, `node --test tests/*.mjs` ve duman testi, onay görüntülerini yeniden alır.
  - **is/c:** yalnız `docs/` altındaki değişiklikleri birleştirir (`git checkout is/c -- docs/PLAN_Z.md` gibi). Kod ve `deneme/*` dalları main'e girmez; PLAN_Z.md'de adları yazılı kalır.
- **Koordinatöre haber:** ikisi de birleşip testler geçince A `docs/tasarim/onay/ONAY_BEKLIYOR.md` dosyasını yazar ve commit'ler. İçinde: birleşen commit'ler, test sonuçları, yeni/yenilenen görüntülerin listesi, bilinen açıklar. Notlara da "ONAY BEKLİYOR" satırı ekler. Koordinatör bu dosyayı düzenli aralıkla kontrol ediyor; bulunca inceler, notlara "ONAYLANDI, 1.14.0'ı yayınla" ya da düzeltme listesi yazar. A bundan sonra 10 dakikada bir notlara bakar; onay gelince yayınlar, düzeltme gelirse B'ye yönlendirilmek üzere kullanıcıya söyler.
- Bir sekme 3 saat içinde HAZIR vermezse A durur, kullanıcıya hangi sekmenin beklendiğini söyler.
