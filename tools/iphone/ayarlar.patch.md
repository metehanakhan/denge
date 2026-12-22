# Ayarlar satırları (js/views/daha.js; ayarlar işi birleşince eklenir)
Koşul: `const ip = /iPhone|iPad|iPod/.test(navigator.userAgent) && !yerel();` ve `import { KESTIRME } …` yerine tembel yükleme.
1. `yukle()` başına: `if (ip) { import('../iphone.js').then((m) => m.ekleAc()); return; }` (js/iphone.js dokunuşu şimdilik kendisi de yakalıyor; bu satır gelince o dinleyici silinebilir)
2. `satir('hatirlatma', …)`: ip ise alt metin 'Takvim’e eklenir'; tıklamada `import('../takvimHatirlat.js').then((m) => m.takvimHatirlatAc())`.
3. `satir('hc', …)`: ip ise başlık 'Apple Sağlık', alt 'Adım, uyku, kilo', tıklamada `import('../iphoneSaglik.js').then((m) => m.appleSaglikAc())`; KESTIRME.url null iken satır hiç çizilmez.
4. `yuklu`: `navigator.standalone === true ||` eklenir.
5. "Health Connect’ten geliyor" (js/sayfalar.js) ve `title="Health Connect"` rozetleri: ip iken "Apple Sağlık’tan geliyor" / "Apple Sağlık".
