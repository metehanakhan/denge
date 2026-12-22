// Testin günü sabit: demo profilinde antrenman günü ve şablon adayı haftanın gününe göre değişir, sınama her gün aynı sonucu versin.
// İlk satırda `import './sabit-gun.mjs'` ile gelir; saat işler, yalnız başlangıç anı sabittir (23 Aralık 2026 Çarşamba 12.00).
const Gercek = Date;
const fark = new Gercek(2026, 11, 23, 12, 0, 0).getTime() - Gercek.now();
globalThis.Date = class extends Gercek {
  constructor(...a) { if (a.length) super(...a); else super(Gercek.now() + fark); }
  static now() { return Gercek.now() + fark; }
};
