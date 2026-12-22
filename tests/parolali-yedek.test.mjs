// 1.20.2 parolalı yedek (js/yedekSifre.js): gidiş dönüş, yanlış parola, bozuk dosya, eski düz yedekler. Yapay veri; parola örnektir.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.location = { hash: '', search: '', href: 'http://yerel/' };
globalThis.navigator ??= {};
globalThis.matchMedia = () => ({ matches: false });
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: {}, documentElement: {} };
const oku = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

const Y = await import('../js/yedekSifre.js');
const { store } = await import('../js/store.js');
const sayfalar = await import('../js/sayfalar.js');
const PAROLA = 'çilek ağacı 42';
store.guncelle((s) => { s.profil.ad = 'Deneme'; s.tarti = [{ t: '2026-12-01', kg: 90 }]; });
const duz = await sayfalar.yedekMetni(false);
const sifreli = await Y.sifrele(duz, PAROLA);
const degistir = (fn) => { const z = JSON.parse(sifreli); fn(z); return JSON.stringify(z); };
const hata = (kod) => (e) => { assert.equal(e.name, 'YedekHatasi'); assert.equal(e.kod, kod); assert.ok(!e.message.includes(PAROLA)); return true; };

test('gidiş dönüş: çözülen metin bayt bayt aynı; Türkçe harf, uzun metin', async () => {
  assert.equal(await Y.coz(sifreli, PAROLA), duz);
  const uzun = JSON.stringify({ m: 'ığüşöç€'.repeat(40000) });
  assert.equal(await Y.coz(await Y.sifrele(uzun, PAROLA), PAROLA), uzun);
});

test('zarf: sürümlü, en az 600.000 tur, 16 bayt tuz, 12 bayt iv; içinde düz veri ve parola yok; her dosyada tuz ve iv yeni', async () => {
  const z = JSON.parse(sifreli);
  assert.deepEqual(Object.keys(z), ['uygulama', 'surum', 'kdf', 'tur', 'tuz', 'sifre', 'iv', 'veri']);
  assert.deepEqual([z.surum, z.kdf, z.sifre], [1, 'PBKDF2-SHA-256', 'AES-GCM-256']);
  assert.ok(z.tur >= 600000);
  assert.deepEqual([atob(z.tuz).length, atob(z.iv).length], [16, 12]);
  assert.ok(!/profil|tarti|Deneme|çilek/.test(sifreli));
  const z2 = JSON.parse(await Y.sifrele(duz, PAROLA));
  assert.ok(z2.tuz !== z.tuz && z2.iv !== z.iv && z2.veri !== z.veri);
});

test('yanlış parola: açılmaz, mevcut veri aynı kalır; harf büyüklüğü ve boşluk önemli', async () => {
  const once = JSON.stringify(store.get());
  for (const p of ['yanlis parola', PAROLA + ' ', PAROLA.toUpperCase(), '']) await assert.rejects(Y.coz(sifreli, p), hata('parola'));
  assert.equal(JSON.stringify(store.get()), once);
});

test('aynı parola ayrık harfle (NFD) yazılsa da açar', async () => {
  assert.equal(await Y.coz(sifreli, PAROLA.normalize('NFD')), duz);
});

test('bozuk dosya: parola sormadan anlaşılır; oynanmış içerik ya da başlık açılmaz', async () => {
  for (const f of [sifreli.slice(0, 200), '{}', 'yedek', 'null', degistir((z) => { delete z.iv; }), degistir((z) => { z.veri = '%%%'; }), degistir((z) => { z.veri = ''; }),
    degistir((z) => { z.tuz = btoa('kisa'); }), degistir((z) => { z.tur = 1000; }), degistir((z) => { z.tur = 1e12; }), degistir((z) => { z.kdf = 'baska'; })]) assert.throws(() => Y.zarfOku(f), hata('bozuk'));
  assert.throws(() => Y.zarfOku(degistir((z) => { z.surum = 2; })), hata('surum'));
  await assert.rejects(Y.coz(degistir((z) => { const d = atob(z.veri); z.veri = btoa(String.fromCharCode(d.charCodeAt(0) ^ 1) + d.slice(1)); }), PAROLA), hata('parola'));
  await assert.rejects(Y.coz(degistir((z) => { z.tur = 600001; }), PAROLA), hata('parola'));
});

test('içe aktarma: düz ve eski yedekler olduğu gibi geçer; yarım dosya sade ileti verir; şifreli dosya eski yoldan veriye dokunmaz', async () => {
  assert.equal(await sayfalar.yedekDosyasiOku(duz), duz);
  const eski = oku('tests/fixtures/yedek-1.0.json');
  assert.equal(await sayfalar.yedekDosyasiOku(eski), eski);
  await assert.rejects(sayfalar.yedekDosyasiOku(sifreli.slice(0, 90)), /^Error: Dosya eksik ya da bozuk\.$/);
  await assert.rejects(sayfalar.yedekDosyasiOku(degistir((z) => { delete z.veri; })), hata('bozuk'));
  const once = JSON.stringify(store.get());
  assert.throws(() => store.iceAktar(sifreli), /Kiloa yedeği değil/);
  assert.equal(JSON.stringify(store.get()), once);
});

test('parola formu: boşsa parolasız; kısa ve uyuşmayan parola sade iletiyle durur', () => {
  assert.equal(Y.parolaDenetle('', ''), null);
  assert.equal(Y.parolaDenetle(PAROLA, PAROLA), '');
  assert.match(Y.parolaDenetle('kisa', 'kisa'), /en az 8/);
  assert.match(Y.parolaDenetle('', PAROLA), /en az 8/);
  assert.match(Y.parolaDenetle(PAROLA, PAROLA + 'x'), /aynı değil/);
});

test('sözleşme: parola günlüğe ya da depoya yazılmaz; otomatik yedek düz kalır; modül tembel ve çevrimdışı önbellekte; uyarı cümlesi ekranda', () => {
  const m = oku('js/yedekSifre.js');
  assert.ok(!/console\.|localStorage|store\b.*guncelle/.test(m));
  assert.ok(!oku('js/otoYedek.js').includes('yedekSifre'));
  for (const f of ['js/sayfalar.js', 'js/views/daha.js', 'js/views/kurulum.js']) assert.ok(!/^import .*yedekSifre/m.test(oku(f)), f);
  assert.ok(oku('sw.js').includes("'./js/yedekSifre.js'"));
  assert.ok(oku('js/sayfalar.js').includes('Parolayı unutursan bu yedek açılamaz; parola geri getirilemez.'));
  assert.ok(!Object.values(depo).join('').includes(PAROLA));
});
