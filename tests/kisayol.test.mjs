// Z1b Android simge kısayolları (js/kisayol.js): sahte @capawesome/capacitor-app-shortcuts eklentisiyle kurulum, tıklama
// olayı → rota → doğru ekran; soğuk başlatmada saklı olay tek işlem; tekrar ve açık pencere koruması; eklenti yokken sessiz.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

globalThis.window = globalThis;
const KOK = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const oku = (f) => readFileSync(resolve(KOK, f), 'utf8');
const { KISAYOLLAR, TEKRAR_SURESI, kisayolRotasi, kisayolAc, kisayolIsleyici, kisayollariKur, kisayolBaslat } = await import('../js/kisayol.js');

// saklanan: Capacitor'ın soğuk başlatmada eklentiye ilettiği, dinleyici eklenince teslim edilen olay(lar)
function sahteKisayol({ saklanan = [] } = {}) {
  const k = { set: [], dinleyici: {} };
  return {
    kayit: k,
    set: async (o) => { k.set.push(o); },
    addListener: async (ad, f) => { k.dinleyici[ad] = f; for (const e of saklanan) f(e); return { remove() {} }; },
  };
}
const eklentiler = (l) => (ad) => l[ad] || null;
const saat = () => { let t = 1e6; const f = () => t; f.ileri = (ms) => { t += ms; }; return f; };
const sessiz = { acikKatman: () => false, bildir: () => {} };

// Her kısayol: beklenen rota ve o rotanın ekranında parametreyi okuyup açan çağrı
const BEKLENEN = {
  tarti: { title: 'Tartı gir', rota: '#/bugun?tarti=1', ekran: 'js/views/bugun.js', acan: 'tartiAc' },
  su: { title: 'Su ekle', rota: '#/bugun?su=1', ekran: 'js/views/bugun.js', acan: 'suEkle' },
  yemek: { title: 'Yemek ekle', rota: '#/ogunler?ekle=1', ekran: 'js/views/ogunler.js', acan: 'yemekEkleAc' },
  magaza: { title: 'Mağazadayım', rota: '#/vucut?magaza=1', ekran: 'js/views/vucut.js', acan: 'magazaAc' },
};

test('dört kısayol: sabit kimlikler, koordinatörün adları, simge adları', () => {
  assert.deepEqual(KISAYOLLAR.map((k) => k.id), ['tarti', 'su', 'yemek', 'magaza']);
  for (const k of KISAYOLLAR) {
    assert.equal(k.title, BEKLENEN[k.id].title);
    assert.equal(k.androidIcon, 'ks_' + k.id);
    assert.ok(k.title.length <= 25, 'kısa etiket (Android short label)');
    assert.ok(!/·|[\u{1F300}-\u{1FAFF}]/u.test(k.title));
  }
});

test('kurulum: eklentiye dört kısayol (id, başlık, androidIcon) bildirilir; eklenti yoksa sessiz', async () => {
  const ks = sahteKisayol();
  assert.equal(await kisayollariKur({ eklentiAl: eklentiler({ AppShortcuts: ks }) }), true);
  assert.deepEqual(ks.kayit.set[0], { shortcuts: KISAYOLLAR.map(({ id, title, androidIcon }) => ({ id, title, androidIcon })) });
  assert.equal(await kisayollariKur({ eklentiAl: () => null }), false);
  assert.equal(await kisayolBaslat({ eklentiAl: () => null, konum: { hash: '' } }), false);
  assert.equal(await kisayollariKur({ eklentiAl: eklentiler({ AppShortcuts: { set: async () => { throw new Error('x'); } } }) }), false);
});

test('rota: sahte eklenti tıklaması her kısayolu doğru ekrana götürür (uygulama açıkken)', async () => {
  const ks = sahteKisayol();
  const konum = { hash: '#/ilerleme' };
  assert.equal(await kisayolBaslat({ eklentiAl: eklentiler({ AppShortcuts: ks }), konum, ...sessiz }), true);
  assert.equal(konum.hash, '#/ilerleme', 'olay yoksa ekran değişmez');
  const tikla = ks.kayit.dinleyici.click;
  assert.equal(typeof tikla, 'function');
  for (const [id, b] of Object.entries(BEKLENEN)) {
    konum.hash = '#/daha';
    tikla({ shortcutId: id });
    assert.equal(konum.hash, b.rota, id);
    // Rota → ekran: sekme ROTALAR'da, ekran parametreyi bir kez okuyup ilgili pencereyi açıyor
    const [, sekme, param] = b.rota.match(/^#\/(\w+)\?(\w+)=1$/);
    assert.match(oku('js/app.js'), new RegExp(`^\\s*${sekme}: \\{`, 'm'), `${sekme} sekmesi`);
    const satir = oku(b.ekran).split('\n').find((l) => l.includes(`ortak.parametre('${param}')`));
    assert.ok(satir, `${b.ekran}: ${param} parametresi okunmuyor`);
    assert.ok(satir.includes(b.acan), `${id}: ${b.acan} çağrılmıyor (${satir.trim()})`);
  }
  konum.hash = '#/bugun';
  tikla({ shortcutId: 'yok' });
  tikla({});
  assert.equal(konum.hash, '#/bugun', 'bilinmeyen kimlik yok sayılır');
  assert.equal(kisayolRotasi('yok'), null);
  assert.equal(kisayolAc('yok', konum), false);
  // İkinci başlatma dinleyiciyi çoğaltmaz
  ks.addListener = async () => { throw new Error('ikinci dinleyici'); };
  await kisayolBaslat({ eklentiAl: eklentiler({ AppShortcuts: ks }), konum, ...sessiz });
});

test('soğuk başlatma: saklı olay (Capacitor başlangıç intent\'i) tek kez işlenir; aynı olay iki kez gelse de tek işlem', async () => {
  for (const [id, b] of Object.entries(BEKLENEN)) {
    const gidilen = [];
    const konum = { set hash(v) { gidilen.push(v); }, get hash() { return gidilen.at(-1) || '#/bugun'; } };
    const ks = sahteKisayol({ saklanan: [{ shortcutId: id }, { shortcutId: id }] });
    await kisayolBaslat({ eklentiAl: eklentiler({ AppShortcuts: ks }), konum, simdi: saat(), ...sessiz });
    assert.deepEqual(gidilen, [b.rota], `${id}: tek işlem`);
  }
  // Ek yerel yol kalmadı (çift işlemin kaynağı): js/kisayol.js AyarAc.kisayol çağırmaz
  assert.ok(!/AyarAc|\.kisayol\(/.test(oku('js/kisayol.js')));
});

test('tekrar koruması: aynı kısayol 3 sn içinde (su 10 sn) yok sayılır, süre geçince yine çalışır', () => {
  const gidilen = [];
  const konum = { set hash(v) { gidilen.push(v); } };
  const simdi = saat();
  const isle = kisayolIsleyici({ konum, simdi, ...sessiz });
  assert.equal(TEKRAR_SURESI.su, 10000);
  assert.equal(isle('su'), 'gitti');
  simdi.ileri(9000);
  assert.equal(isle('su'), 'tekrar', 'başka uygulama arka arkaya su ekletemez');
  simdi.ileri(1500);
  assert.equal(isle('su'), 'gitti');
  assert.equal(isle('tarti'), 'gitti', 'farklı kısayol beklemez');
  simdi.ileri(2000);
  assert.equal(isle('tarti'), 'tekrar');
  simdi.ileri(1500);
  assert.equal(isle('tarti'), 'gitti');
  assert.deepEqual(gidilen, ['#/bugun?su=1', '#/bugun?su=1', '#/bugun?tarti=1', '#/bugun?tarti=1']);
});

test('açık pencere: alt sayfa ya da form açıkken kısayol onu kapatmaz, yok sayılır ve kısa not verir', () => {
  const gidilen = [];
  const notlar = [];
  let acik = true;
  const isle = kisayolIsleyici({ konum: { set hash(v) { gidilen.push(v); } }, simdi: saat(), acikKatman: () => acik, bildir: (m) => notlar.push(m) });
  assert.equal(isle('su'), 'acikPencere');
  assert.equal(isle('yemek'), 'acikPencere');
  assert.deepEqual(gidilen, [], 'rota değişmez (hashchange tüm sayfaları kapatırdı)');
  assert.deepEqual(notlar, ['Önce açık pencereyi kapat', 'Önce açık pencereyi kapat']);
  acik = false;
  assert.equal(isle('magaza'), 'gitti');
  assert.deepEqual(gidilen, ['#/vucut?magaza=1']);
});

test('su kısayolu sessiz değil: Bugün "… ml su eklendi" bildirimi ve Geri al', () => {
  const satir = oku('js/views/bugun.js').split('\n').find((l) => l.includes("ortak.parametre('su')"));
  assert.match(satir, /suEkle\(tarih, bardak\); bildir\(`\$\{bardak\} ml su eklendi`, \{ geriAl: \(\) => suEkle\(tarih, -bardak\) \}\)/);
});

test('simgeler: android_hazirla.py kısayol simgeleri KISAYOLLAR ile aynı ve js/simgeler.js setinden', async () => {
  const py = oku('tools/android_hazirla.py');
  const harita = Object.fromEntries([...py.match(/KISAYOL_SIMGELERI = \{([^}]*)\}/)[1].matchAll(/'(\w+)': '(\w+)'/g)].map((m) => [m[1], m[2]]));
  assert.deepEqual(harita, Object.fromEntries(KISAYOLLAR.map((k) => [k.androidIcon, k.simge])));
  const { SIMGELER } = await import('../js/simgeler.js');
  for (const k of KISAYOLLAR) assert.ok(SIMGELER[k.simge]?.govde, `${k.simge} simgesi setinde`);
});

test('bağlantılar: açılışta yalnız APK\'da tembel başlar; simge değişince kısayollar gecikmeyle yenilenir', () => {
  const app = oku('js/app.js');
  assert.match(app, /if \(yerel\(\)\) import\('\.\/kisayol\.js'\)\.then\(\(m\) => m\.kisayolBaslat\(\)\)/);
  assert.ok(!/^import .*kisayol/m.test(app), 'statik içe aktarma yok (ilk yükleme sınırı)');
  assert.match(oku('js/views/daha.js'), /ai\.set\(\{ ad: id \}\)[\s\S]{0,400}setTimeout\(\(\) => import\('\.\.\/kisayol\.js'\)\.then\(\(m\) => m\.kisayollariKur\(\)\)[^\n]*, 1500\)/);
  assert.ok(oku('sw.js').includes("'./js/kisayol.js'"));
});
