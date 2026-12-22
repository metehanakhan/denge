// Tutarlılık oranı ve kayıt takvimi (ANA_PLAN §5 madde 4 ve 5, Ö-04). Sabit tarih verilir; bugünün tarihine bağlı değil.
import './saat-sabit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window ??= globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {} };
const { store, gun, gunEkle } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const T = await import('../js/kayitTakvim.js');

const B = '2026-12-09'; // çarşamba
const KALEM = { id: 'x', ad: 'Örnek', k: 400, p: 20, c: 40, f: 12, l: 3, s: 200 };
function kur(baslangic, { ogun = [], su = [], tarti = [], tam = [] } = {}) {
  store.guncelle((s) => {
    s.gunler = {}; s.tarti = tarti.map((n) => ({ t: gunEkle(B, -n), kg: 90 }));
    Object.assign(s.profil, { kurulum: true, baslangicTarih: baslangic });
    for (const n of [...ogun, ...tam]) gun(gunEkle(B, -n)).ogun.kahvalti = [{ ...KALEM }];
    for (const n of tam) gun(gunEkle(B, -n)).tamam = true;
    for (const n of su) gun(gunEkle(B, -n)).su = 500;
  });
}
const dizi = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

test('tutarlılık: son 28 günün yazılan günleri; öğün, su ya da tartı günü doldurur', () => {
  kur(gunEkle(B, -100), { ogun: dizi(0, 20), su: [21], tarti: [22], tam: [] });
  const r = calc.tutarlilik(B);
  assert.deepEqual([r.yazilan, r.gun, r.bit], [23, 28, B]);
  assert.equal(r.bas, gunEkle(B, -27));
  assert.equal(T.tutarlilikCumlesi(r), "Son 28 günün 23'ünde yazdın");
});

test('tutarlılık: bugün henüz yazılmadıysa pencere dünde biter (süren gün eksik sayılmaz)', () => {
  kur(gunEkle(B, -100), { ogun: dizi(1, 28) });
  const r = calc.tutarlilik(B);
  assert.deepEqual([r.yazilan, r.gun, r.bit], [28, 28, gunEkle(B, -1)]);
  assert.equal(T.tutarlilikCumlesi(r), 'Son 28 günün hepsinde yazdın');
});

test('tutarlılık: 28 günden yeni kullanıcıda payda başlangıçtan bu yana geçen gün', () => {
  kur(gunEkle(B, -9), { ogun: [0, 1, 3, 5, 6, 8, 9] });
  assert.deepEqual((({ yazilan, gun: g }) => [yazilan, g])(calc.tutarlilik(B)), [7, 10]);
  // Kurulum günü, ilk kayıt
  kur(B, { ogun: [0] });
  assert.equal(T.tutarlilikCumlesi(calc.tutarlilik(B)), 'İlk gününü yazdın');
  // Kurulum günü, henüz kayıt yok: payda 0, bölme hatası yok
  kur(B);
  assert.deepEqual((({ gun: g, oran }) => [g, oran])(calc.tutarlilik(B)), [0, 0]);
  assert.match(T.tutarlilikCumlesi(calc.tutarlilik(B)), /İlk kaydınla/);
  // Kurulumdan önceye yazılmış öğün paydayı uzatır; geçmişten alınmış tartı uzatmaz
  kur(gunEkle(B, -4), { ogun: dizi(0, 6), tarti: [60, 90] });
  assert.deepEqual((({ yazilan, gun: g }) => [yazilan, g])(calc.tutarlilik(B)), [7, 7]);
});

test('tutarlılık: tek boş gün oranı yalnız biraz oynatır; uzun arada suçlamayan cümle', () => {
  kur(gunEkle(B, -100), { ogun: dizi(0, 27).filter((n) => n !== 10) });
  assert.equal(calc.tutarlilik(B).yazilan, 27);
  kur(gunEkle(B, -100), { ogun: dizi(40, 60) });
  const c = T.tutarlilikCumlesi(calc.tutarlilik(B));
  assert.equal(c, 'Bir kayıtla yeniden başla');
  for (const m of [c, T.takvimSayfasi(store.get(), B)]) assert.doesNotMatch(m, /kaçırdın|kaybettin|bozuldu|başarısız|yalnızca 0/i);
});

test('takvim: 12 hafta, pazartesiden başlar; durumlar tam, kayıt, boş, önce, ileri', () => {
  kur(gunEkle(B, -30), { tam: [1, 2, 30], su: [3], ogun: [5] });
  const v = calc.kayitTakvimi(B);
  assert.equal(v.gunler.length, 84);
  assert.equal(new Date(v.gunler[0].t + 'T12:00:00').getDay(), 1);
  const d = (n) => v.gunler.find((g) => g.t === gunEkle(B, -n)).durum;
  assert.deepEqual([d(1), d(3), d(5), d(4), d(0), d(30), d(31)], ['tam', 'kayit', 'kayit', 'bos', 'bugun', 'tam', 'once']);
  assert.equal(v.gunler.at(-1).durum, 'ileri', 'pazar henüz gelmedi');
  assert.deepEqual([v.tam, v.yazilan, v.gun], [3, 5, 30], 'bugün boşken sayıya girmez');
  // Tutarlılıkla aynı kayıt tanımı
  assert.equal(calc.kayitTakvimi(B, store.get(), 4).yazilan, 4);
});

test('kart: bir cümle, dokununca sayfa; anlam renkten bağımsız (biçim sınıfı ve ekran okuyucu özeti)', () => {
  kur(gunEkle(B, -40), { tam: dizi(0, 20) });
  const h = T.tutarlilikKarti(store.get(), B);
  assert.match(h, /<h2>Son 28 günün 21'inde yazdın<\/h2>/);
  assert.match(h, /data-takvim-ac aria-label="Son 12 haftanın kayıt takvimi: 41 günün 21'inde kayıt var, 21 gün tam yazıldı\. Ayrıntıyı aç"/);
  assert.equal((h.match(/<i class="kyt-/g) || []).length, 35, 'kartta 5 haftalık takvim; 12 haftanın tamamı sayfada');
  const sayfa = T.takvimSayfasi(store.get(), B);
  for (const x of ['Gün tam yazıldı', 'Kayıt var', 'Kayıt yok', 'Pzt', 'Paz']) assert.ok(sayfa.includes(x), x);
  assert.match(sayfa, /<li>7 Aralık haftası: 3 gün<\/li>/);
});

test('sayı eki okunuşa göre', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 24].map(T.sayiInde),
    ["1'inde", "2'sinde", "3'ünde", "4'ünde", "5'inde", "6'sında", "7'sinde", "8'inde", "9'unda", "10'unda", "20'sinde", "30'unda", "40'ında", "24'ünde"]);
});
