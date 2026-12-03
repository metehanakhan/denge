# Sekme komutları (3 Aralık 19:30)

Her pencereye kendi kutusunu yapıştır. Kaynak belgeler:
- `docs/KOORDINATOR_NOTLARI.md`
- `docs/PLAN_BEDEN2.md` (s4)
- `docs/tasarim/yeni/PANTOLON_REHBERI.md`
- `docs/PARALEL.md`

## A (ana pencere: uygulama klasörü)

```
docs/KOORDINATOR_NOTLARI.md ve docs/PLAN_BEDEN2.md (s4, §6 ve §5) dosyalarını diskten oku. 1) 1.14.0: C'yi bekleme; is/b birleşmiş, testler ve duman testi geçince docs/tasarim/onay/ONAY_BEKLIYOR.md yaz, sonra 10 dakikada bir notlara bak; koordinatör "ONAYLANDI" yazınca 1.14.0'ı yayınla (etiket, APK, Pages), düzeltme listesi yazarsa onu yap ve yeniden ONAY_BEKLIYOR yaz. 2) Beklerken F2 pilot klibine başla: pantolon beli, §5 storyboard, mevcut tools/manken/klip.py hattıyla; WebM + MP4 + poster, iki tema, servis çalışanı medya önbelleği, kart bileşeninde video oynatıcı. Görüntüleri docs/tasarim/onay/beden/ altına koy, notlara "Z6-F2 ONAY BEKLİYOR" yaz. 3) B ya da C "HAZIR" işareti verince birleştirmeden önce çapraz inceleme sonucunu (PLAN_BEDEN2 §7) kontrol et, testleri çalıştır. Z6 kodu main'e 1.14.0 yayınından sonra girer. Türkçe konuş.
```

## B (uygulama-b klasörü)

```
..\uygulama\docs\KOORDINATOR_NOTLARI.md ve ..\uygulama\docs\PLAN_BEDEN2.md (s4) dosyalarını oku. Önce git merge main. Sırayla: 1) F0 (§4'teki 10 madde ve doğruluk vektörü tablosu birebir, testlerle) → git commit --allow-empty -m "HAZIR: is/b". 2) F5 js/bedenTakvim.js: docs/bilim/beden-takvim-vektor.json ile ±1 gün eşleşen saf işlev ve testler; arayüze koordinatör maketi gelince geç. 3) F1 çekirdek ölçü alanları ve göç testleri. C'nin dalı "HAZIR" olunca çapraz inceleme yap (PLAN_BEDEN2 §7): git diff main...is/c'yi oku, sonucu kendi dalına boş commit mesajıyla yaz ("İnceleme is/c: ..."). Her madde ayrı commit. Push, etiket, APK yok. Türkçe konuş.
```

## C (uygulama-c klasörü)

```
..\uygulama\docs\KOORDINATOR_NOTLARI.md, ..\uygulama\docs\PLAN_BEDEN2.md (s4) ve ..\uygulama\docs\tasarim\yeni\PANTOLON_REHBERI.md (özellikle §4b) dosyalarını oku. Önce git merge main. Sırayla: 1) PLAN_Z.md'yi bitir, commit, "HAZIR: is/c". 2) F7 gerçekçi pantolon render hattı: tools/manken/pantolon.py (Blender 4.2, mevcut manken ve render.py yöntemi, kumaş benzetimi, bolluk payı tablosu, ayrıntılar, malzemeler). İlk teslim yalnız jean, BKİ 34, 7 kalıp önden + Regular ve Athletic 3/4 açı → docs/tasarim/onay/beden/f7-render-*.png, commit, "HAZIR: is/c". Koordinatör onayı olmadan kalan seti üretme. 3) F7 rozet ve tür kuralları + testler (arayüzsüz). 4) F4 saf çekirdek: bedenAyristir.js, eşleştirme (pantolon alanları dahil) ve 12 örnek test. B'nin dalı "HAZIR" olunca çapraz inceleme yap: git diff main...is/b'yi oku, sonucu kendi dalına boş commit mesajıyla yaz ("İnceleme is/b: ..."). Push yok. Türkçe konuş.
```

## Sen yokken

- Koordinatör (Claude) yarım saatte bir klasörü kontrol eder.
- 1.14.0 onay dosyası gelince görüntüleri inceler. Notlara ya "ONAYLANDI" yazar (A yayınlar) ya da düzeltme listesi yazar.
- Pilot klibi ve pantolon renderlarını da inceler, sonucu notlara yazar.
- Döndüğünde sohbette özet bulursun.
