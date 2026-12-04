// Z1b Android simge kısayolları (js/kisayol.js): sahte @capawesome/capacitor-app-shortcuts eklentisiyle kurulum, tıklama
// olayı → rota → doğru ekran; soğuk başlatma (AyarAc.kisayol); eklenti yokken sessiz. Simgeler android_hazirla.py ile aynı.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

globalThis.window = globalThis;
const KOK = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const oku = (f) => readFileSync(resolve(KOK, f), 'utf8');
const { KISAYOLLAR, kisayolRotasi, kisayolAc, kisayollariKur, kisayolBaslat } = await import('../js/kisayol.js');

function sahteKisayol() {
  const k = { set: [], dinleyici: {} };
  return {
    kayit: k,
    set: async (o) => { k.set.push(o); },
    addListener: async (ad, f) => { k.dinleyici[ad] = f; return { remove() {} }; },
  };
}
const eklentiler = (l) => (ad) => l[ad] || null;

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
  // Web: eklenti yok, hata yok
  assert.equal(await kisayollariKur({ eklentiAl: () => null }), false);
  assert.equal(await kisayolBaslat({ eklentiAl: () => null, konum: { hash: '' } }), false);
  // set reddedilirse açılış bozulmaz
  assert.equal(await kisayollariKur({ eklentiAl: eklentiler({ AppShortcuts: { set: async () => { throw new Error('x'); } } }) }), false);
});

test('rota: sahte eklenti tıklaması her kısayolu doğru ekrana götürür (uygulama açıkken)', async () => {
  const ks = sahteKisayol();
  const konum = { hash: '#/ilerleme' };
  assert.equal(await kisayolBaslat({ eklentiAl: eklentiler({ AppShortcuts: ks, AyarAc: { kisayol: async () => ({}) } }), konum }), true);
  assert.equal(konum.hash, '#/ilerleme', 'bekleyen kısayol yoksa ekran değişmez');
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
  // Bilinmeyen kimlik yok sayılır
  konum.hash = '#/bugun';
  tikla({ shortcutId: 'yok' });
  tikla({});
  assert.equal(konum.hash, '#/bugun');
  assert.equal(kisayolRotasi('yok'), null);
  assert.equal(kisayolAc('yok', konum), false);
  // İkinci başlatma dinleyiciyi çoğaltmaz
  ks.addListener = async () => { throw new Error('ikinci dinleyici'); };
  await kisayolBaslat({ eklentiAl: eklentiler({ AppShortcuts: ks }), konum });
});

test('soğuk başlatma: uygulama kapalıyken kısayolla açılınca AyarAc.kisayol() kimliği ekrana götürür', async () => {
  for (const [id, b] of Object.entries(BEKLENEN)) {
    const konum = { hash: '#/bugun' };
    let sor = 0;
    const AyarAc = { kisayol: async () => { sor++; return { id }; } };
    await kisayolBaslat({ eklentiAl: eklentiler({ AppShortcuts: sahteKisayol(), AyarAc }), konum });
    assert.equal(konum.hash, b.rota, id);
    assert.equal(sor, 1);
  }
  // Eski APK: AyarAc.kisayol yok ya da reddeder → sessiz
  const konum = { hash: '#/bugun' };
  await kisayolBaslat({ eklentiAl: eklentiler({ AppShortcuts: sahteKisayol(), AyarAc: {} }), konum });
  await kisayolBaslat({ eklentiAl: eklentiler({ AppShortcuts: sahteKisayol(), AyarAc: { kisayol: async () => { throw new Error('UNIMPLEMENTED'); } } }), konum });
  assert.equal(konum.hash, '#/bugun');
});

test('simgeler: android_hazirla.py kısayol simgeleri KISAYOLLAR ile aynı ve js/simgeler.js setinden', async () => {
  const py = oku('tools/android_hazirla.py');
  const harita = Object.fromEntries([...py.match(/KISAYOL_SIMGELERI = \{([^}]*)\}/)[1].matchAll(/'(\w+)': '(\w+)'/g)].map((m) => [m[1], m[2]]));
  assert.deepEqual(harita, Object.fromEntries(KISAYOLLAR.map((k) => [k.androidIcon, k.simge])));
  const { SIMGELER } = await import('../js/simgeler.js');
  for (const k of KISAYOLLAR) assert.ok(SIMGELER[k.simge]?.govde, `${k.simge} simgesi setinde`);
});

test('bağlantılar: açılışta yalnız APK\'da tembel başlar; simge değişince kısayollar yenilenir; vucut mağaza parametresi', () => {
  const app = oku('js/app.js');
  assert.match(app, /if \(yerel\(\)\) import\('\.\/kisayol\.js'\)\.then\(\(m\) => m\.kisayolBaslat\(\)\)/);
  assert.ok(!/^import .*kisayol/m.test(app), 'statik içe aktarma yok (ilk yükleme sınırı)');
  assert.match(oku('js/views/daha.js'), /ai\.set\(\{ ad: id \}\)[\s\S]{0,300}kisayollariKur\(\)/);
  assert.ok(oku('sw.js').includes("'./js/kisayol.js'"));
});
