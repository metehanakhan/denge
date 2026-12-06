// Sıra 17 (ANA_PLAN §3.5, PLAN_BEDEN2 F2): kalan gövde ölçülerinin klipleri, pilot (pantolon beli) hattıyla.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};

const kok = new URL('..', import.meta.url);
const oku = (y) => readFileSync(new URL(y, kok), 'utf8');
const { BEDEN_KLIP, bedenKlipVar, bedenMedya, bedenKlipHtml, KLIPLI } = await import('../js/manken.js');
const { adimGorselleri, BEDEN_BUL, BEDEN_BOLUM } = await import('../js/olcumIcerik.js');
const { TUM_BOLGELER } = await import('../js/content.js');

// Pilot pantolon beli; bel (doğal bel) eski temel klibinde kalır; iç bacak doğrusal ölçü (sarma değil), bu hatta yok
const GOVDE = ['boyun', 'omuz', 'gogus', 'kol', 'onkol', 'bilek', 'karin', 'kalca', 'uyluk', 'baldir'];
const medya = (id, tema, ek) => new URL(bedenMedya(id, tema, ek).replace('./', ''), kok);

test('her gövde bölgesinin klibi var; dosya adı tek kaynak (BEDEN_KLIP), bölge listesinde olmayan klip yok', () => {
  for (const id of GOVDE) assert.ok(BEDEN_KLIP[id], id);
  const bolgeler = new Set(TUM_BOLGELER.map((r) => r.id));
  for (const id of Object.keys(BEDEN_KLIP)) assert.ok(bolgeler.has(id), `${id} bölge listesinde yok`);
  assert.equal(BEDEN_KLIP.kol, 'pazu');
  assert.equal(new Set(Object.values(BEDEN_KLIP)).size, Object.keys(BEDEN_KLIP).length, 'iki bölge aynı dosyayı kullanmaz');
});

test('yalnız erkek manken (KARARLAR 4 e): kadında gövde klibi yok, pantolon beli herkeste', () => {
  for (const id of GOVDE) { assert.ok(bedenKlipVar(id, 'e'), id); assert.ok(!bedenKlipVar(id, 'k'), id); }
  assert.ok(bedenKlipVar('pantolonBel', 'k'));
  assert.ok(!bedenKlipVar('bel', 'e') && !bedenKlipVar('icBacak', 'e'));
});

test('medya: iki tema, WebM + MP4 ≤ 150 KB, poster, Bul ve Oku görselleri', () => {
  for (const id of GOVDE) for (const tema of ['gece', 'gun']) {
    for (const ek of ['.webm', '.mp4']) {
      const y = medya(id, tema, ek);
      assert.ok(existsSync(y), `${id} ${tema}${ek} yok`);
      const kb = statSync(y).size / 1024;
      assert.ok(kb <= 150 && kb > 15, `${id} ${tema}${ek}: ${kb.toFixed(0)} KB`);
    }
    for (const ek of ['.jpg', '-bul.jpg', '-oku.jpg', '-sonuc.jpg']) {
      const y = medya(id, tema, ek);
      assert.ok(existsSync(y), `${id} ${tema}${ek} yok`);
      assert.ok(statSync(y).size < 120 * 1024, `${id} ${tema}${ek} büyük`);
    }
  }
});

test('ölçüm modu: erkekte Bul (şeritsiz kare), Sar (klip), Oku (yakın çekim) ayrı; yedek kırpma adımın adıyla', () => {
  for (const id of GOVDE) for (const tema of ['gece', 'gun']) {
    const g = adimGorselleri('e', id, tema);
    assert.equal(g.bul.poster, bedenMedya(id, tema, '-bul.jpg'));
    assert.equal(g.sar.poster, bedenMedya(id, tema, '.jpg'));
    assert.equal(g.oku.poster, bedenMedya(id, tema, '-oku.jpg'));
    assert.ok(!g.bul.video && g.sar.video && !g.oku.video);
    assert.equal(g.olc.poster, bedenMedya(id, tema, '-sonuc.jpg'), 'cetvel ekranında balonsuz kare');
    assert.deepEqual(g.sar.bolum, BEDEN_BOLUM.sar);
    assert.deepEqual(['bul', 'sar', 'oku'].map((k) => g[k].yedekKirp), ['bul', 'sar', 'oku']);
  }
  assert.ok(BEDEN_BOLUM.sar[0] >= 0.4 && BEDEN_BOLUM.sar[1] < 3.0, 'döngü karışımına girmez');
  // Kadın: eski görseller (temel 4 bölgede eski klip, ötekilerde yakın çekim)
  for (const id of GOVDE) {
    const g = adimGorselleri('k', id, 'gece');
    assert.ok(!g.bul.poster.includes('medya/beden'), id);
    if (!KLIPLI.includes(id)) assert.match(g.bul.poster, /img\/manken\/yakin\/k-/);
  }
});

test('Bul kaplaması: her bölgenin nirengi noktası render izdüşümünden, kadraj içinde', () => {
  for (const id of GOVDE) {
    const b = BEDEN_BUL[id];
    assert.ok(b && b.isaret.length >= 1, `${id}: nirengi yok`);
    for (const [ad, x, y] of b.isaret) {
      assert.ok(ad.length > 2, id);
      assert.ok(x > 0.03 && x < 0.97 && y > 0.03 && y < 0.97, `${id}: ${ad} kadraj dışında (${x}, ${y})`);
    }
    if (b.cizgi) assert.equal(b.cizgi.length, 3);
  }
});

test('hikâye: erkekte ilk kart gövde klibi, yüklenemezse yakın çekim; kadında eski görsel', async () => {
  const { store } = await import('../js/store.js');
  const { konuBul } = await import('../js/hikayeler.js');
  for (const [cins, beklenen] of [['e', true], ['k', false]]) {
    store.guncelle((s) => { s.profil.cinsiyet = cins; });
    for (const id of GOVDE) {
      const ilk = konuBul('olcu-' + id, { eylemsiz: true }).kartlar[0].gorsel;
      assert.equal(ilk.includes(`medya/beden/${BEDEN_KLIP[id]}-`), beklenen, `${cins} ${id}`);
      if (beklenen) {
        assert.match(ilk, /<video/);
        assert.match(ilk, new RegExp(`data-klip-yedek="img/manken/yakin/e-${id}-dogru\\.webp"`));
        assert.ok(!/<img/.test(ilk), 'yedek görsel baştan DOM\'da değil (gizli tembel resim decode beklemesini kilitler)');
      }
    }
  }
  assert.equal(bedenKlipHtml('boyun', { tema: 'gun', azalt: false }).includes('klip-yedek'), false, 'yedek verilmezse yok');
  assert.match(oku('js/manken.js'), /f\.dataset\.klipYedek/, 'klip yüklenemeyince yedek görsel eklenir');
});

test('servis çalışanı: gövde klipleri ilk yükte inmez, ilk izlemede kalıcı medya önbelleğine girer (pilotla aynı)', () => {
  const sw = oku('sw.js');
  const dosyalar = sw.slice(sw.indexOf('const DOSYALAR'), sw.indexOf('];', sw.indexOf('const DOSYALAR')));
  assert.ok(!/medya\//.test(dosyalar), 'medya önceden indirilmemeli');
  assert.match(sw, /url\.pathname\.includes\('\/medya\/'\)/);
  assert.match(sw, /caches\.open\(MEDYA\)/);
  assert.match(oku('css/app.css'), /\.klip\.klip-yok \.klip-yedek \{ display: block;/);
});
