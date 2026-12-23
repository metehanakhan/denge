// Kolaylık turu (22 Aralık 2026): aramada miktarlı yazı, her eklemede "Geri al", doğru öğün ekleri, son hareketler,
// yapışkan ana eylem ve Araçlar kutuları.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.location = { hash: '#/ogunler', search: '', href: 'http://yerel/#/ogunler' };
globalThis.navigator ??= {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: null, createElement: () => ({}), documentElement: {} };

const S = await import('../js/store.js');
const Y = await import('../js/yemekSec.js');
const { sonHareketler } = await import('../js/elleGiris.js');
const oku = (y) => readFileSync(new URL('../' + y, import.meta.url), 'utf8');
const bugun = S.anahtar();

test('arama: miktar ya da birden çok yemek yazılınca hazır kart, yalnız ad aramadır', () => {
  const ids = (q) => Y.aramaKalemleri(q)?.kalemler.map((x) => x.besin?.id ?? 'su');
  assert.deepEqual(ids('2 yumurta'), ['haslanmis-yumurta']);
  assert.equal(Y.aramaKalemleri('2 yumurta').kalemler[0].mik, 2);
  assert.deepEqual(ids('2 yumurta, 1 simit, 2 çay'), ['haslanmis-yumurta', 'simit', 'cay-sekersiz']);
  assert.deepEqual(ids('yarım simit'), ['simit']);
  assert.deepEqual(ids('üç köfte'), ['izgara-kofte']);
  for (const q of ['yumurta', 'mercimek çorbası', 'yarım yağlı süt', 'ka', '', '2', '2 zzqx', 'birlik']) assert.equal(Y.aramaKalemleri(q), null, q);
  assert.deepEqual(Y.aramaKalemleri('2 yumurta, zzqx').eksik, ['zzqx']);
});

test('geri al: eklenen kalemler kimlikle çıkarılır, aynı öğündeki diğerleri kalır', () => {
  const k = { fid: 'simit', ad: 'Simit', g: 120, por: '1 adet', mik: 1, k: 330, p: 10, c: 60, f: 5, l: 3, s: 500 };
  const ilk = S.kalemleriEkle([k], bugun, 'kahvalti');
  const iki = S.kalemleriEkle([k, k], bugun, 'kahvalti');
  assert.equal(iki.length, 2);
  assert.equal(new Set([...ilk, ...iki]).size, 3, 'kimlikler ayrı');
  // Kalem bu arada başka öğüne taşınmış olsa da geri alınır
  S.store.guncelle((s) => { const o = s.gunler[bugun].ogun; o.aksam.push(o.kahvalti.pop()); });
  S.kalemleriCikar(iki, bugun);
  const o = S.store.get().gunler[bugun].ogun;
  assert.deepEqual(o.kahvalti.map((x) => x.id), ilk);
  assert.equal(o.aksam.length, 0);
});

test('öğün ekleri: "Öğle yemeğine", "dünkü akşam yemeğini"; kesmeli biçim kalmadı', () => {
  assert.deepEqual(['kahvalti', 'ogle', 'aksam', 'ara'].map(S.ogunYonelme), ['Kahvaltıya', 'Öğle yemeğine', 'Akşam yemeğine', 'Ara öğüne']);
  assert.deepEqual(['kahvalti', 'ogle', 'aksam', 'ara'].map(S.ogunBelirtme), ['kahvaltıyı', 'öğle yemeğini', 'akşam yemeğini', 'ara öğünü']);
});

test('hareket: son yapılanlar yeniden eskiye, tekrarsız, süresiyle', () => {
  S.store.guncelle((s) => {
    const y = (t, l) => { s.gunler[t] = { ...(s.gunler[t] || { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: 0 }), hareket: l }; };
    y(bugun, [{ id: 'a', tip: 'yoga', dk: 20 }]);
    y(S.gunEkle(bugun, -1), [{ id: 'b', tip: 'yoga', dk: 40 }, { id: 'c', tip: 'dans', dk: 45 }, { id: 'd', tip: 'bilinmeyen', dk: 5 }]);
    y(S.gunEkle(bugun, -40), [{ id: 'e', tip: 'tenis', dk: 60 }]);
  });
  assert.deepEqual(sonHareketler(bugun), [{ tip: 'yoga', dk: 20 }, { tip: 'dans', dk: 45 }]);
});

test('ana eylem yapışkan: porsiyon, hareket, hızlı kalori ve kendi yemeğin', () => {
  assert.equal((oku('js/yemekSec.js').match(/eylem-alt/g) || []).length, 3);
  assert.match(oku('js/elleGiris.js'), /class="eylem-alt eg-alt"[\s\S]{0,300}data-kaydet/);
  assert.match(oku('css/app.css'), /\.sayfa-govde > \.eylem-alt \{ position: sticky; bottom: calc\(-1 \* var\(--b-5\)/);
});

test('her ekleme ve silme bildiriminde Geri al var', () => {
  for (const [dosya, kaliplar] of [
    ['js/sayfalar.js', [/kopyalandı`, \{ geriAl/]],
    ['js/elleGiris.js', [/bildir\('Tartı silindi', \{ geriAl/, /kg kaydedildi`, \{ geriAl/, /silindi`, \{ geriAl/, /adım kaydedildi`, \{ geriAl/]],
    ['js/hizliEkle.js', [/ml su eklendi`, \{ geriAl/]],
    ['js/views/ogunler.js', [/kalem eklendi, [^`]*`, \{ geriAl/, /Şablon silindi', \{ geriAl/]],
  ]) for (const k of kaliplar) assert.match(oku(dosya), k, dosya);
});

test('Araçlar: ayarların üstünde, dokuz kutu, arama satır sınıfıyla bulur', () => {
  const d = oku('js/views/daha.js');
  assert.ok(d.indexOf('data-ds-grup="araclar"') < d.indexOf('data-ds-grup="asistan"'));
  assert.equal((d.match(/\$\{kutu\('/g) || []).length, 9);
  assert.match(d, /class="ds-satir ds-kutu" data-e=/);
});

test('ilk tartı geri alınınca profildeki kilo eski hâline döner', () => {
  assert.match(oku('js/elleGiris.js'), /s\.profil\.kilo = s\.tarti\.at\(-1\)\?\.kg \?\? kilo;/);
});

test('küçük ikon ailesi: kullanılan her ad çizili, dolgulu gövde ve dolu ayrıntı css ile gelir', async () => {
  const { ikon } = await import('../js/ui.js');
  const { readdirSync } = await import('node:fs');
  const adlar = new Set();
  for (const k of ['js', 'js/views']) for (const f of readdirSync(new URL(`../${k}/`, import.meta.url))) if (f.endsWith('.js')) for (const m of oku(`${k}/${f}`).matchAll(/\bikon\('([a-z]+)'/g)) adlar.add(m[1]);
  assert.ok(adlar.size > 35);
  for (const ad of [...adlar, 'basak', 'tuz']) assert.match(ikon(ad), /<(path|rect|circle|g) /, ad);
  assert.match(oku('css/app.css'), /\.ikon \.ik-y, \.ikon \.ik-g \{ fill: currentColor; fill-opacity: \.2; \}/);
});

test('iç sayfa dili: ayrıntı katlanır satır, formül ve gizlilik metni silinmedi', async () => {
  const { ayrinti, icGrup } = await import('../js/ui.js');
  assert.match(ayrinti('<p>x</p>', 'Neden?'), /^<details class="ic-ayrinti"><summary>.*Neden\?.*<\/summary><div><p>x<\/p><\/div><\/details>$/);
  assert.match(icGrup('Ad', '<i></i>', 'not'), /bolum-baslik">Ad<.*class="liste"><i><\/i>.*ic-not">not</);
  const d = oku('js/views/daha.js');
  for (const x of ['6,25×boy', '7.700 kcal', '1.000 kcal ve harcamanın %30', '35 ml', 'Open Food Facts’e gider', 'tıbbi bir cihaz değildir']) assert.ok(d.includes(x), x);
});
