// 1.20.2: rozet biçimi ailesini anlatır (madalyalar; önceki Y-03 daire/altıgen/şerit biçimlerinin yerine). Eski rozetlerin
// kimliği, adı ve kazanılma tarihi korunur; görseller internetsiz açılır. Saf kaynak ve işaretleme denetimi.
import './saat-sabit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window ??= globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {} };
const R = await import('../js/rozet.js');
const { store, anahtar, gunEkle } = await import('../js/store.js');
const oku = (y) => readFileSync(new URL('../' + y, import.meta.url), 'utf8');
const CSS = oku('css/app.css'), SW = oku('sw.js');

// 1.20.1'deki 15 rozet: kimlik (kayıtlı tarihin anahtarı) ve ad
const ESKI = { 'ilk-tam-gun': 'İlk tam gün', 'seri-7': '7 gün kesintisiz', 'ilk-kg': 'İlk kilo', 'kg-5': '−5 kg', 'kg-10': '−10 kg', 'kg-15': '−15 kg', 'kg-20': '−20 kg', 'kg-25': '−25 kg',
  'yuzde-5': '%5', 'yuzde-10': '%10', 'bel-5': 'Bel −5 cm', 'antrenman-1': 'İlk antrenman', 'antrenman-12': '12 antrenman', 'beden-1': 'Bir beden küçüldün', 'gun-30': '30 gün' };

test('her rozetin ailesi var; 1.20.1 rozetlerinin kimliği ve adı aynı', () => {
  const aile = new Set(R.AILELER.map(([id]) => id));
  for (const r of R.ROZETLER) assert.ok(aile.has(r.aile), r.id);
  for (const [id, ad] of Object.entries(ESKI)) assert.equal(R.ROZETLER.find((r) => r.id === id)?.ad, ad, id);
});

test('eski kazanılmış rozetler tarihleriyle kalır; yenileri eklenir, eskinin tarihi değişmez', () => {
  const bugun = anahtar(), tarih = Object.fromEntries(Object.keys(ESKI).map((id, i) => [id, gunEkle(bugun, -100 - i)]));
  store.guncelle((s) => {
    Object.assign(s.profil, { kurulum: true, baslangicKilo: 120, kilo: 93, hedefKilo: 80, boy: 180 });
    s.tarti = Array.from({ length: 200 }, (_, i) => ({ t: gunEkle(bugun, i - 199), kg: 120 - i * 0.14 }));
    s.olcum = [{ t: gunEkle(bugun, -190), bel: 120 }, { t: gunEkle(bugun, -10), bel: 105 }];
    s.antrenman = { ...(s.antrenman || {}), gecmis: Array.from({ length: 12 }, (_, i) => ({ t: gunEkle(bugun, -i * 3) })) };
    s.beden = { ...(s.beden || {}), kucultme: 1 };
    s.gunler = {};
    for (let i = 1; i <= 40; i++) s.gunler[gunEkle(bugun, -i)] = { su: 0, adim: 0, ogun: Object.fromEntries(['kahvalti', 'ogle', 'aksam'].map((o) => [o, [{ id: `${o}${i}`, ad: 'Deneme', g: 100, k: 500, p: 20, kh: 50, y: 20 }]])) };
    s.rozetler = { ...tarih };
  });
  const yeni = R.rozetKontrol().map((r) => r.id);
  assert.ok(yeni.includes('seri-30'), 'geçmiş kayıtlardan yeni rozet kazanılır');
  assert.ok(!yeni.some((id) => ESKI[id]), 'eski rozet ikinci kez kutlanmaz');
  for (const [id, t] of Object.entries(tarih)) assert.equal(store.get().rozetler[id], t, `${id} tarihi`);
  const l = R.rozetDurumu();
  for (const [id, t] of Object.entries(tarih)) { const r = l.find((x) => x.id === id); assert.equal(r.kazanildi, true, id); assert.equal(r.tarih, t, id); }
});

test('rafta madalya görseli ve ekran okuyucu adı; Y-03 biçimlerinin stili kalmadı', () => {
  const h = R.rozetRafi({ son: 3 });
  assert.equal((h.match(/<button type="button" class="rozet-oge kazanildi" data-rozet="[\w-]+" aria-label="[^"]+, kazanıldı">/g) || []).length, 3);
  assert.equal((h.match(/<img src="\.\/img\/rozet\/[\w-]+\.webp" alt=""/g) || []).length, 3);
  assert.doesNotMatch(CSS, /\.rz-(seri|olcu)\b|\.rozet-grup\b/);
});

test('madalyalar internetsiz açılır: her rozetin görseli sw.js ön indirme listesinde, fazlası yok', () => {
  const liste = [...SW.matchAll(/'\.\/img\/rozet\/([\w-]+)\.webp'/g)].map((x) => x[1]).sort();
  assert.deepEqual(liste, R.ROZETLER.map((r) => r.id).sort());
  assert.deepEqual(readdirSync(new URL('../img/rozet/', import.meta.url)).sort(), liste.map((x) => `${x}.webp`));
});

test('demoda kutlanacak yeni rozet kalmaz: kazanılanların hepsi demo verisinde işaretli', async () => {
  const { demoVeri } = await import('../js/demo.js');
  const v = demoVeri();
  store.guncelle((s) => { for (const k of Object.keys(s)) delete s[k]; Object.assign(s, v); });
  assert.deepEqual(R.rozetKontrol().map((r) => r.id), []);
});
