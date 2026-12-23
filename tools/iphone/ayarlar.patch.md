# Ayarlar satırları (claude/ayarlar-saat, js/views/daha.js)
iPhone'da dokunuşu js/iphone.js yakalar (`data-e` yukle, hatirlatma, hc) ve doğru ekranı açar; yalnız YAZILAR kalıyor.
1. import: `iphoneWeb` ← '../surum.js' (bu dalda).
2. Hatırlatma karosu/satırı: `iphoneWeb()` ise alt yazı "Takvim’inden gelir" ("Yalnız APK’da" yerine).
3. Saat / Health Connect karosu: `iphoneWeb()` ise ad "Apple Sağlık", durum "Elle yaz" ("Yalnız APK’da" yerine).
4. `yuklu`: `navigator.standalone === true || matchMedia(…)`.
Saat ekranı `saatBaglaAc` başka yerden açılıyorsa başına: `if (iphoneWeb()) return import('./iphoneSaglik.js').then((m) => m.appleSaglikAc());`
