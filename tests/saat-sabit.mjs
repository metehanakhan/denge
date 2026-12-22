// Test saati: Date'i 18 Aralık 2026 Cuma 12.00'ye (yerel) kaydırır, saat oradan normal işler.
//
// Neden: demo verisi "bugün"den geriye 45 gün üretilir; bazı testler ise sabit tarihli saatlerle (7 ya da 20 Aralık 2026)
// konuşur ya da haftanın gününe bağlı bir görev bekler. Gerçek takvim ilerleyince uygulama değişmediği hâlde testler
// düşüyordu ve etiketteki APK derlemesini durduruyordu (22 Aralık 2026).
//
// Kullanım: dosyanın İLK import'u olmalı (uygulama modülleri yüklenmeden önce çalışsın): import './saat-sabit.mjs';
// Açıkça verilen tarihler (new Date('2026-12-07T14:00:00')) değişmez; yalnız "şimdi" kayar.
const Gercek = globalThis.Date;
const fark = new Gercek(2026, 11, 18, 12, 0, 0).getTime() - Gercek.now();
globalThis.Date = class Date extends Gercek {
  constructor(...a) { if (a.length) super(...a); else super(Gercek.now() + fark); }
  static now() { return Gercek.now() + fark; }
};
