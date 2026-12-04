// Y5 (1.15.0): şablonlar (Şablonlarım ilk çip, öğün menüsünde kaydet, 3. tekrarda öneri) ve hızlı kalori çipleri.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = {
  getItem: (k) => (k in depo ? depo[k] : null),
  setItem: (k, v) => { depo[k] = String(v); },
  removeItem: (k) => { delete depo[k]; },
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store, anahtar, gunEkle, gun, sablonAdayi, sablonKaydet, kalemleriEkle, sablonlar } = await import('../js/store.js');
const { ipucuSec, ipucuKapat } = await import('../js/tur.js');
const { hizliCipleri, HIZLI_KCAL, DISARIDA } = await import('../js/yemekSec.js');
const oku = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

const KAHVALTI = [
  { id: 'a', fid: 'haslanmis-yumurta', ad: 'Haşlanmış yumurta', g: 100, por: '1 adet (orta)', mik: 2, k: 155, p: 13, c: 1, f: 11, l: 0, s: 124 },
  { id: 'b', fid: 'simit', ad: 'Simit', g: 110, por: '1 adet', mik: 1, k: 300, p: 9, c: 55, f: 6, l: 2, s: 400 },
];
const yaz = (tarih, ogun, l) => store.guncelle(() => { gun(tarih).ogun[ogun] = l.map((x) => ({ ...x })); });

test('şablon önerisi: aynı öğün 3. kez yazılınca aday olur, 2. kezde olmaz', () => {
  store.sifirla();
  const b = anahtar();
  yaz(gunEkle(b, -5), 'kahvalti', KAHVALTI);
  yaz(b, 'kahvalti', KAHVALTI);
  assert.equal(sablonAdayi(b), null, '2. kez: öneri yok');
  yaz(gunEkle(b, -2), 'kahvalti', [...KAHVALTI].reverse()); // sıra farkı aynı öğün sayılır
  const a = sablonAdayi(b);
  assert.equal(a?.ogun, 'kahvalti');
  assert.equal(a.kalemler.length, 2);
});

test('şablon önerisi: şablonu zaten varsa, tek kalemse ya da 14 günden eskiyse aday yok', () => {
  store.sifirla();
  const b = anahtar();
  for (const i of [0, 3, 6]) yaz(gunEkle(b, -i), 'kahvalti', KAHVALTI);
  assert.ok(sablonAdayi(b));
  sablonKaydet(b, 'kahvalti', 'Her zamanki kahvaltım');
  assert.equal(sablonAdayi(b), null, 'şablonu olan öğün önerilmez');
  store.sifirla();
  for (const i of [0, 1, 2]) yaz(gunEkle(b, -i), 'ara', KAHVALTI.slice(0, 1));
  assert.equal(sablonAdayi(b), null, 'tek kalemlik öğün önerilmez');
  store.sifirla();
  for (const i of [0, 15, 16]) yaz(gunEkle(b, -i), 'kahvalti', KAHVALTI);
  assert.equal(sablonAdayi(b), null, '14 günden eski tekrar sayılmaz');
});

test('şablon önerisi kartı bir kez: ipucu kapatılınca (ya da şablon yapılınca) bir daha seçilmez', () => {
  store.sifirla();
  assert.equal(ipucuSec(['sablonOner', 'ogrenme']), 'sablonOner', 'ekran başına tek ipucu, öneri önce');
  ipucuKapat('sablonOner');
  assert.equal(ipucuSec(['sablonOner', 'ogrenme']), 'ogrenme');
  const kaynak = oku('js/views/ogunler.js');
  assert.match(kaynak, /ipucuKapat\('sablonOner'\); sablonAdiAc/, '"Şablon yap" kartı kapatır');
  assert.match(kaynak, /seviye: 'bilgi'[^\n]*baslik: 'Bunu şablon yapalım mı\?'/);
  // K8: Öğünler 200 kelime; kart metinsiz, açıklama "Şablon yap"ın açtığı alt sayfada (≤ 1 ikincil satır, ≤ 90 karakter)
  const aciklama = /baslik: 'Şablon olarak kaydet',\s*icerik: `<p class="ikincil">([^<]+)<\/p>/.exec(kaynak)?.[1];
  assert.ok(aciklama && aciklama.length <= 90, 'alt sayfa açıklaması: ' + aciklama);
});

test('şablon tek dokunuşla eklenir: kalemler kopyalanır, yeni kimlik alır, son yenenlere girer', () => {
  store.sifirla();
  const b = anahtar();
  yaz(gunEkle(b, -1), 'kahvalti', KAHVALTI);
  const t = sablonKaydet(gunEkle(b, -1), 'kahvalti', '');
  assert.equal(t.ad, 'Her zamanki kahvaltım');
  kalemleriEkle(sablonlar()[0].kalemler, b, 'ogle');
  const l = store.get().gunler[b].ogun.ogle;
  assert.equal(l.length, 2);
  assert.ok(l.every((x) => x.id && !['a', 'b'].includes(x.id)));
  assert.equal(store.get().son[0], 'simit');
});

test('yemek ekle: çip sırası Şablonlarım, Son yediklerin, Favoriler; şablonu olan Şablonlarım ile açılır', () => {
  const k = oku('js/yemekSec.js');
  assert.match(k, /\[\['sablon', 'Şablonlarım'\], \['son', 'Son yediklerin'\], \['favori', 'Favoriler'\]/);
  assert.match(k, /let sekme = sablonlar\(\)\.length \? 'sablon' : 'son'/);
  assert.match(k, /data-sablon-ekle="\$\{esc\(t\.id\)\}"[^>]*>Ekle<\/button>/, 'şablon satırında "Ekle"');
  assert.match(oku('js/views/ogunler.js'), /<b>Şablon olarak kaydet<\/b>/, 'öğün menüsünde "Şablon olarak kaydet"');
});

test('hızlı kalori çipleri: 300 / 500 / 800 kcal ve "Dışarıda yemek"; "+" menüsü aynı alt sayfayı açar', () => {
  assert.deepEqual(HIZLI_KCAL, [300, 500, 800]);
  assert.equal(DISARIDA, 'Dışarıda yemek');
  const h = hizliCipleri({ k: 500 });
  assert.deepEqual([...h.matchAll(/>([^<]+)<\/button>/g)].map((m) => m[1]), ['300 kcal', '500 kcal', '800 kcal', 'Dışarıda yemek']);
  assert.match(h, /data-hazir-k="500" aria-pressed="true"/);
  const arti = oku('js/hizliEkle.js');
  assert.match(arti, />Hızlı ekle</);
  assert.match(arti, /m\.hizliEkleAc\(/, '"+" menüsü yemekSec hızlı kalori alt sayfasını açar (kopya ekran yok)');
  assert.ok(!/data-kaydet/.test(arti), '"+" menüsünde ayrı kayıt formu yok');
  assert.match(oku('js/yemekSec.js'), /Açıklama \(isteğe bağlı\)/);
});
