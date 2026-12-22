// Koordinatör denetimi (3 Aralık 17:40, KOORDINATOR_NOTLARI "HATALAR"): ortalamalar, gün kısaltmaları, ezik yazı,
// "Şimdi" etiketi, ondalık.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { body: { classList: { add() {}, remove() {} } }, querySelector: () => null, addEventListener() {} };

const KOK = new URL('..', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const oku = (y) => readFileSync(join(KOK, y), 'utf8');
const jsDosyalari = (d = 'js') => readdirSync(join(KOK, d)).flatMap((f) => (statSync(join(KOK, d, f)).isDirectory() ? jsDosyalari(join(d, f)) : f.endsWith('.js') ? [join(d, f)] : []));

const { store, anahtar, gunEkle, gun } = await import('../js/store.js');

test('1: haftalık özet ortalaması yarım bugünü saymaz', async () => {
  const { haftaOzeti } = await import('../js/program.js');
  store.sifirla();
  store.guncelle((s) => { Object.assign(s.profil, { kurulum: true, cinsiyet: 'e', yas: 35, boy: 181, kilo: 114, hedefKilo: 88, aktivite: 1.375, hiz: 0.75 }); });
  const b = anahtar();
  const yaz = (a, k) => store.guncelle(() => { gun(a).ogun.ogle = [{ id: 'x' + a, ad: 'x', k, p: 0, c: 0, f: 0 }]; });
  // Sıra 9 / P1-7: "biten" gün = tamamlanmış gün (geçmişte yalnız bir öğün yazılan gün de sayılmaz)
  for (let i = 1; i <= 6; i++) { yaz(gunEkle(b, -i), 2000); store.guncelle(() => { gun(gunEkle(b, -i)).tamam = true; }); }
  yaz(b, 500); // bugün: yalnız kahvaltı, gün bitmedi
  const o = haftaOzeti(b);
  assert.equal(o.kayit, 7, 'kayıt günü sayısı bugünü içerir');
  assert.equal(o.ortGun, 6, 'ortalama 6 biten günden');
  assert.equal(Math.round(o.ortK), 2000);
  store.guncelle(() => { gun(gunEkle(b, -3)).tamam = false; });
  assert.equal(haftaOzeti(b).ortGun, 5, 'tamamlanmamış geçmiş gün sayılmaz');
  store.guncelle(() => { gun(gunEkle(b, -3)).tamam = true; });
  // Bugün tamamlanırsa sayılır
  store.guncelle(() => { gun(b).tamam = true; });
  assert.equal(haftaOzeti(b).ortGun, 7);
});

test('1: İlerleme kalori ortalaması da yalnız biten günlerden', () => {
  // Bölge grafiği: kalori dünden geriye (bugün grafikte de ortalamada da yok)
  assert.match(oku('js/views/ilerleme.js'), /for \(let i = gunSay; i >= 1; i--\)/);
});

test('2: gün kısaltmaları tek set (Pzt Sal Çar Per Cum Cmt Paz); iki harfli kısaltma yok', async () => {
  const { GUN_KISA, gunKisa } = await import('../js/ui.js');
  assert.deepEqual(GUN_KISA, ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt']);
  assert.equal(gunKisa('2026-12-05'), 'Cmt');
  assert.equal(gunKisa('2026-12-04'), 'Cum');
  assert.equal(gunKisa('2026-12-06'), 'Paz');
  assert.equal(gunKisa('2026-12-07'), 'Pzt');
  for (const f of jsDosyalari()) {
    const s = oku(f);
    assert.ok(!/gunAdi\([^)]*\)\.slice\(/.test(s), `${f}: gün adı kırpılıyor`);
    assert.ok(!/'Pt', 'Sa'|'Cu', 'Ct'|'Pa', 'Pz'/.test(s), `${f}: iki harfli gün listesi`);
    assert.ok(!/weekday: 'short'/.test(s), `${f}: tarayıcıya bağlı kısaltma`);
  }
});

test('3: hiçbir grafikte preserveAspectRatio="none" ile <text> birlikte yok', () => {
  for (const f of jsDosyalari()) {
    const s = oku(f);
    for (const m of s.matchAll(/<svg[^>]*preserveAspectRatio="none"[\s\S]*?<\/svg>/g)) {
      assert.ok(!/<text/.test(m[0]), `${f}: ezilen SVG yazısı`);
    }
  }
});

test('4: kilo için "Şimdi" etiketi yok; trend gösteren yerde "Trend"', () => {
  for (const f of ['js/views/daha.js', 'js/views/ilerleme.js']) assert.ok(!/<span>Şimdi ?<b>/.test(oku(f)), `${f}: "Şimdi" etiketi`);
  assert.match(oku('js/views/daha.js'), /<span>Trend<b>\$\{ondalikSabit\(tk\)\}/);
  // İlerleme kilo kartı son tartıyı gösterir (İnceleme 3, madde 3: büyük sayı son tartı, altında "trend … kg" ya da
  // ilk haftada "ilk tartıdan … kg"; ortak kural kiloOzeti / kiloMetinleri, ayrıntısı tests/kilo-karti.test.mjs)
  // Ufuk (22 Aralık): Kilo sahnesinin büyük sözü dönemde verilen kilo; altında ilk ve son tartı, yanında "trend … kg"
  assert.match(oku('js/views/ilerleme.js'), /\$\{ondalikSabit\(ilkT\.y\)\} kg'dan \$\{ondalikSabit\(sonT\.y\)\} kg'a/);
  assert.match(oku('js/views/ilerleme.js'), /`trend \$\{ondalikSabit\(sonTrendK\)\} kg`/);
  assert.match(oku('js/views/ilerleme.js'), /kiloMetinleri\(kOz\)/);
  assert.match(oku('js/views/daha.js'), /\(bas - tk\) \/ \(bas - p\.hedefKilo\)/, 'yüzde trendden');
});

test('5: ölçü değişimi başlığında bölge adı ve birim; etkin çip görünür alana kayar', () => {
  const s = oku('js/views/ilerleme.js');
  assert.match(s, /Ölçü değişimi: \$\{esc\(bolgeAd\)\}/);
  assert.match(s, /\(cm\)/);
  assert.match(s, /\[data-olcu-cipler\] \[aria-pressed="true"\]/);
});

test('6: kilo değerleri her yerde bir ondalık (114,0)', async () => {
  const { ondalikSabit } = await import('../js/ui.js');
  assert.equal(ondalikSabit(114), '114,0');
  assert.equal(ondalikSabit(114.06), '114,1');
  for (const f of jsDosyalari()) {
    const s = oku(f);
    assert.ok(!/ondalik\((son\.trend|trMap\.get\(x\.t\)|x\.kg|bugunTarti\.kg|p\.hedefKilo|p\.kilo)\)/.test(s), `${f}: kilo değişken ondalıkla yazılıyor`);
  }
});
